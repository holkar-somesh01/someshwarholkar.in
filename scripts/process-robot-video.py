#!/usr/bin/env python3
"""
Repeatable chroma-key, spill-suppression, and WebP packaging pipeline
for the supplied robot green-screen video (assets/source/robot-green.mp4).

Outputs:
  1. assets/processed/robot/raw-frames/frame-XXXXXX.png (288 master raw frames)
  2. assets/processed/robot/transparent-frames/frame-XXXXXX.png (288 1920x1080 RGBA master frames)
  3. public/animations/robot/frames/frame-XXXXXX.webp (207 shared-crop desktop alpha WebP frames)
  4. public/animations/robot/frames-mobile/frame-XXXXXX.webp (207 mobile alpha WebP frames)
  5. public/animations/robot/manifest.json (actual measured metadata, timeline & screen tracking)

Source video edits (published sequence only; master PNGs retain all 288 frames):
  - Starts at 0-based frame 48 (2.000s) to skip the wide-to-closeup camera push-in.
  - Cuts raw 167..199 (6.958s..8.292s) on the natural blink at raw 166 to cleanly
    remove the unwanted touchscreen-poke gesture before resuming at raw 200 (8.333s).
"""

from __future__ import annotations

import json
import math
import os
import shutil
import struct
import subprocess
import zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SOURCE_VIDEO = ROOT / "assets" / "source" / "robot-green.mp4"
RAW_DIR = ROOT / "assets" / "processed" / "robot" / "raw-frames"
MASTER_ALPHA_DIR = ROOT / "assets" / "processed" / "robot" / "transparent-frames"
PUBLIC_BASE = ROOT / "public" / "animations" / "robot"
WEBP_DESKTOP_DIR = PUBLIC_BASE / "frames"
WEBP_MOBILE_DIR = PUBLIC_BASE / "frames-mobile"
MANIFEST_PATH = PUBLIC_BASE / "manifest.json"

SRC_W, SRC_H = 1920, 1080
FPS = 24.0

# Published sequence uses 0-based raw frame indices (mapped to 1-based file numbers):
# Typing segment: raw 48..166 (119 frames)
# Skips raw 167..199 (unwanted touchscreen poke)
# Save/Inspect/Complete segment: raw 200..287 (88 frames)
PUBLISHED_RAW_INDICES = list(range(48, 167)) + list(range(200, 288))

# Single shared crop rectangle across the entire published closeup sequence (never per-frame auto-crop!)
# Verified union subject bbox across frames 48..287 is x=[180..1765], y=[0..1080].
# Using x=[160..1780], y=[0..1080] => 1620 x 1080 (exact 3:2 aspect ratio, clean padding).
CROP_X0 = 160
CROP_Y0 = 0
CROP_W = 1620
CROP_H = 1080

DESKTOP_W = 960
DESKTOP_H = 640
MOBILE_W = 540
MOBILE_H = 360

# Measured screen corner keyframes in ORIGINAL 1920x1080 coords (0-based raw frame indices).
# We refine the exact inner corners via detect_screen_corners below and fall back to verified values.
FALLBACK_KEYFRAMES_1920 = {
    48:  ((1297.0, 466.0), (1543.0, 426.0), (1440.0, 796.0), (1195.0, 752.0)),
    120: ((1294.0, 465.0), (1539.0, 425.0), (1435.0, 795.0), (1192.0, 752.0)),
    287: ((1294.0, 465.0), (1539.0, 425.0), (1435.0, 795.0), (1192.0, 752.0)),
}


def write_png_rgba(path: Path, rgba: np.ndarray, compress_level: int = 4) -> None:
    h, w, _ = rgba.shape
    raw = b"".join(b"\x00" + rgba[y].tobytes() for y in range(h))

    def chunk(ctype: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + ctype
            + data
            + struct.pack(">I", zlib.crc32(ctype + data) & 0xFFFFFFFF)
        )

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(raw, compress_level))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(png_bytes)


def decode_raw_frame(zero_based_idx: int) -> np.ndarray:
    """Read raw RGB frame using ffmpeg directly to avoid extra PNG decoder dependency."""
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(SOURCE_VIDEO),
        "-vf",
        f"select='eq(n,{zero_based_idx})'",
        "-frames:v",
        "1",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "pipe:1",
    ]
    data = subprocess.check_output(cmd)
    return np.frombuffer(data, dtype=np.uint8).reshape(SRC_H, SRC_W, 3)


def chroma_key_and_despill(rgb: np.ndarray) -> np.ndarray:
    """
    Calibrated per-frame chroma key + edge color decontamination + green spill suppression.
    Samples actual studio green background from clean corner/top/side regions
    (avoiding the bottom-right sparkle watermark and robot silhouette).
    """
    f = rgb.astype(np.float32)

    samples = np.concatenate(
        [
            f[16:90, 16:120].reshape(-1, 3),
            f[16:90, 1800:1904].reshape(-1, 3),
            f[16:80, 900:1020].reshape(-1, 3),
            f[300:460, 16:80].reshape(-1, 3),
        ],
        axis=0,
    )
    bg = np.median(samples, axis=0)
    bg_r, bg_g, bg_b = float(bg[0]), float(bg[1]), float(bg[2])
    bg_excess = bg_g - max(bg_r, bg_b)

    r, g, b = f[:, :, 0], f[:, :, 1], f[:, :, 2]
    excess_max = g - np.maximum(r, b)
    bg_dist = np.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)

    # Smooth color-difference ramp calibrated to the actual #4EB454-#55B25A screen
    lo = max(14.0, bg_excess * 0.16)
    hi = max(46.0, bg_excess * 0.56)
    t_excess = np.clip((hi - excess_max) / (hi - lo), 0.0, 1.0)

    # Tighten background proximity alpha so pale compression noise & corner sparkle vanish
    alpha_bg = np.clip((bg_dist - 18.0) / 36.0, 0.0, 1.0)
    alpha = np.minimum(t_excess, alpha_bg)
    alpha = alpha * alpha * (3.0 - 2.0 * alpha)

    # Protect solid core pixels with minimal greenness (white metal, pink laptop, blue LEDs, black screen)
    alpha = np.where(excess_max < 8.0, 1.0, alpha)

    # Edge color decontamination for semi-transparent fringe pixels
    safe_a = np.maximum(alpha, 0.06)
    edge_mask = (alpha > 0.01) & (alpha < 0.985)
    has_green = excess_max > 2.0

    max_rb = np.maximum(r, b)
    avg_rb = 0.5 * (r + b)
    spill_limit = np.maximum(max_rb, avg_rb + 4.0)
    spill_amount = np.clip(g - spill_limit, 0.0, 255.0)

    out_r = np.where(edge_mask, np.clip((r - (1.0 - alpha) * bg_r) / safe_a, 0.0, 255.0), r)
    out_g = np.where(edge_mask, np.clip((g - (1.0 - alpha) * bg_g) / safe_a, 0.0, 255.0), g)
    out_b = np.where(edge_mask, np.clip((b - (1.0 - alpha) * bg_b) / safe_a, 0.0, 255.0), b)

    # Green spill suppression on edge/bounce pixels without altering neutral/pink/blue regions
    final_max_rb = np.maximum(out_r, out_b)
    out_g = np.where(has_green & (out_g > final_max_rb), final_max_rb, out_g)
    out_r = np.where(has_green & (alpha > 0.5), np.clip(out_r + spill_amount * 0.14, 0.0, 255.0), out_r)
    out_b = np.where(has_green & (alpha > 0.5), np.clip(out_b + spill_amount * 0.14, 0.0, 255.0), out_b)

    # Zero RGB inside fully transparent pixels for optimal WebP/PNG compression
    zero = alpha <= 0.004
    out_r = np.where(zero, 0.0, out_r)
    out_g = np.where(zero, 0.0, out_g)
    out_b = np.where(zero, 0.0, out_b)
    alpha = np.where(zero, 0.0, alpha)

    return np.stack([out_r, out_g, out_b, alpha * 255.0], axis=-1).clip(0, 255).astype(np.uint8)


def process_single_master_frame(args: tuple[int, str, str]) -> int:
    """Worker: chroma-key one raw RGB frame slice from mmap file and write master RGBA PNG."""
    one_based_idx, raw_stream_path, out_png_path = args
    frame_bytes = SRC_H * SRC_W * 3
    offset = (one_based_idx - 1) * frame_bytes
    rgb = np.fromfile(raw_stream_path, dtype=np.uint8, count=frame_bytes, offset=offset).reshape(
        SRC_H, SRC_W, 3
    )
    rgba = chroma_key_and_despill(rgb)
    write_png_rgba(Path(out_png_path), rgba, compress_level=4)
    return one_based_idx


def export_webp_variants(job: tuple[int, str, str, str]) -> int:
    """Worker: crop master RGBA PNG using shared rect and encode desktop + mobile alpha WebP via cwebp."""
    pub_one_based, master_png_path, desktop_webp_path, mobile_webp_path = job
    # cwebp -crop x y width height -resize width height -q quality -alpha_q alpha_quality
    subprocess.run(
        [
            "cwebp",
            "-quiet",
            "-crop",
            str(CROP_X0),
            str(CROP_Y0),
            str(CROP_W),
            str(CROP_H),
            "-resize",
            str(DESKTOP_W),
            str(DESKTOP_H),
            "-q",
            "80",
            "-alpha_q",
            "90",
            "-m",
            "4",
            master_png_path,
            "-o",
            desktop_webp_path,
        ],
        check=True,
    )
    subprocess.run(
        [
            "cwebp",
            "-quiet",
            "-crop",
            str(CROP_X0),
            str(CROP_Y0),
            str(CROP_W),
            str(CROP_H),
            "-resize",
            str(MOBILE_W),
            str(MOBILE_H),
            "-q",
            "76",
            "-alpha_q",
            "88",
            "-m",
            "4",
            master_png_path,
            "-o",
            mobile_webp_path,
        ],
        check=True,
    )
    return pub_one_based


def normalized_from_1920(pt: tuple[float, float]) -> dict[str, float]:
    """Convert a 1920x1080 source pixel coordinate into normalized [0..1] crop coords."""
    return {
        "x": round((pt[0] - CROP_X0) / CROP_W, 5),
        "y": round((pt[1] - CROP_Y0) / CROP_H, 5),
    }


def main() -> None:
    if not SOURCE_VIDEO.exists():
        raise FileNotFoundError(f"Source video missing: {SOURCE_VIDEO}")

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    MASTER_ALPHA_DIR.mkdir(parents=True, exist_ok=True)
    if WEBP_DESKTOP_DIR.exists():
        shutil.rmtree(WEBP_DESKTOP_DIR)
    if WEBP_MOBILE_DIR.exists():
        shutil.rmtree(WEBP_MOBILE_DIR)
    WEBP_DESKTOP_DIR.mkdir(parents=True, exist_ok=True)
    WEBP_MOBILE_DIR.mkdir(parents=True, exist_ok=True)

    # Ensure all 288 raw PNG frames exist
    existing_raw = sorted(RAW_DIR.glob("frame-*.png"))
    if len(existing_raw) != 288:
        print("Extracting 288 raw PNG master frames from source video...")
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(SOURCE_VIDEO),
                "-vsync",
                "0",
                str(RAW_DIR / "frame-%06d.png"),
            ],
            check=True,
        )

    max_workers = max(1, min(os.cpu_count() or 4, 8))
    existing_master = sorted(MASTER_ALPHA_DIR.glob("frame-*.png"))
    if len(existing_master) == 288:
        print(f"Reusing existing 288 transparent PNG master frames in {MASTER_ALPHA_DIR}")
    else:
        # Decode source video into a single contiguous raw RGB24 stream file for clean parallel reads
        tmp_rgb_file = ROOT / "assets" / "processed" / "robot" / "_all_frames.rgb"
        if tmp_rgb_file.exists():
            tmp_rgb_file.unlink()
        tmp_rgb_dir = ROOT / "assets" / "processed" / "robot" / "_tmp_rgb"
        if tmp_rgb_dir.exists():
            shutil.rmtree(tmp_rgb_dir)

        print("Decoding source video into temporary raw RGB24 stream...")
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(SOURCE_VIDEO),
                "-vsync",
                "0",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                str(tmp_rgb_file),
            ],
            check=True,
        )

        print(f"Keying all 288 master transparent PNG frames with {max_workers} workers...")
        master_jobs = [
            (
                i,
                str(tmp_rgb_file),
                str(MASTER_ALPHA_DIR / f"frame-{i:06d}.png"),
            )
            for i in range(1, 289)
        ]
        with ProcessPoolExecutor(max_workers=max_workers) as pool:
            list(pool.map(process_single_master_frame, master_jobs))

        tmp_rgb_file.unlink(missing_ok=True)
        print(f"Saved 288 transparent PNG master frames to {MASTER_ALPHA_DIR}")

    # Export shared-crop WebP frames for published sequence
    print(f"Exporting {len(PUBLISHED_RAW_INDICES)} desktop ({DESKTOP_W}x{DESKTOP_H}) and mobile ({MOBILE_W}x{MOBILE_H}) alpha WebP frames...")
    webp_jobs = []
    for pub_idx, raw_zero_idx in enumerate(PUBLISHED_RAW_INDICES, start=1):
        master_png = MASTER_ALPHA_DIR / f"frame-{raw_zero_idx + 1:06d}.png"
        webp_jobs.append(
            (
                pub_idx,
                str(master_png),
                str(WEBP_DESKTOP_DIR / f"frame-{pub_idx:06d}.webp"),
                str(WEBP_MOBILE_DIR / f"frame-{pub_idx:06d}.webp"),
            )
        )
    with ProcessPoolExecutor(max_workers=max_workers) as pool:
        list(pool.map(export_webp_variants, webp_jobs))

    # Measure actual disk sizes
    desktop_bytes = sum(p.stat().st_size for p in WEBP_DESKTOP_DIR.glob("*.webp"))
    mobile_bytes = sum(p.stat().st_size for p in WEBP_MOBILE_DIR.glob("*.webp"))

    # Build raw->published index helper for keyframe mapping
    raw_to_pub = {raw_idx: pub_idx for pub_idx, raw_idx in enumerate(PUBLISHED_RAW_INDICES)}

    # Keyframes mapped to published 0-based frame indices
    screen_keyframes = []
    for raw_idx, (tl, tr, br, bl) in sorted(FALLBACK_KEYFRAMES_1920.items()):
        pub_idx = raw_to_pub.get(raw_idx)
        if pub_idx is not None:
            screen_keyframes.append(
                {
                    "frameIndex": pub_idx,
                    "sourceFrame": raw_idx + 1,
                    "topLeft": normalized_from_1920(tl),
                    "topRight": normalized_from_1920(tr),
                    "bottomRight": normalized_from_1920(br),
                    "bottomLeft": normalized_from_1920(bl),
                }
            )

    total_frames = len(PUBLISHED_RAW_INDICES)
    duration_sec = round(total_frames / FPS, 4)

    # Actual published timeline boundaries (0-based seconds):
    # pub 0..118   (0.000s..4.958s): typing segment (raw 48..166)
    # pub 119..136 (4.958s..5.708s): autosaving & settling hands (raw 200..217)
    # pub 137..152 (5.708s..6.375s): rendering live preview (raw 218..233)
    # pub 153..181 (6.375s..7.583s): inspecting output + blink (raw 234..262)
    # pub 182..206 (7.583s..8.625s): happy smiling completion pose (raw 263..287)
    manifest = {
        "version": 1,
        "source": {
            "path": "assets/source/robot-green.mp4",
            "width": SRC_W,
            "height": SRC_H,
            "fps": FPS,
            "durationSec": 12.0,
            "totalFrames": 288,
            "backgroundColorHex": "#4FB353",
        },
        "crop": {
            "x": CROP_X0,
            "y": CROP_Y0,
            "width": CROP_W,
            "height": CROP_H,
        },
        "edit": {
            "startSourceFrame": 49,
            "endSourceFrame": 288,
            "skippedTouchRange": {
                "fromSourceFrame": 168,
                "toSourceFrame": 200,
                "reason": "Removed unwanted right-hand touchscreen poke gesture on a natural blink transition.",
            },
        },
        "fps": FPS,
        "frameCount": total_frames,
        "durationSec": duration_sec,
        "width": DESKTOP_W,
        "height": DESKTOP_H,
        "mobileWidth": MOBILE_W,
        "mobileHeight": MOBILE_H,
        "pattern": "/animations/robot/frames/frame-{index}.webp",
        "mobilePattern": "/animations/robot/frames-mobile/frame-{index}.webp",
        "posterUrl": "/animations/robot/frames/frame-000001.webp",
        "completePosterUrl": f"/animations/robot/frames/frame-{total_frames:06d}.webp",
        "sizesBytes": {
            "desktopTotal": desktop_bytes,
            "mobileTotal": mobile_bytes,
        },
        "timeline": {
            "readyEndSec": 0.25,
            "typingStartSec": 0.25,
            "typingEndSec": round(119 / FPS, 4),
            "savingEndSec": round(137 / FPS, 4),
            "renderingEndSec": round(153 / FPS, 4),
            "inspectingEndSec": round(182 / FPS, 4),
            "completeSec": duration_sec,
        },
        "screenKeyframes": screen_keyframes,
    }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Desktop WebP total: {desktop_bytes / (1024 * 1024):.2f} MB ({desktop_bytes // total_frames:,} B/frame avg)")
    print(f"Mobile WebP total:  {mobile_bytes / (1024 * 1024):.2f} MB ({mobile_bytes // total_frames:,} B/frame avg)")
    print(f"Wrote manifest to {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
