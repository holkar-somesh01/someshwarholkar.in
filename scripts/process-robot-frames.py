#!/usr/bin/env python3
"""
Deterministic local video-processing pipeline for the final robot hero video:
  assets/source/Robot_typing_on_laptop_6be8fa47_1080p.mp4

Pipeline stages:
  1. Verify source metadata via ffprobe (1920x1080, 24 FPS, ~12s, 288 frames).
  2. Extract ALL native 24 FPS raw PNG master frames (0-based: frame_0000.png .. frame_0287.png)
     into assets/processed/robot-final/raw-frames/ (outside public/).
  3. Apply per-frame adaptive vertical studio-green chroma key, edge color decontamination,
     anti-magenta protection, and selective green spill suppression while preserving
     blue LEDs, white armor, individual fingers, chair wheels, desk legs, dark grey laptop,
     and coffee mug into assets/processed/robot-final/transparent-frames/.
  4. Measure the exact union foreground alpha bounding box across ALL decoded frames and
     compute ONE single shared crop rectangle with safety padding (never per-frame crops).
  5. Export optimized transparent WebP runtime frames + poster.webp:
       public/animations/robot-final/poster.webp
       public/animations/robot-final/poster-complete.webp
       public/animations/robot-final/desktop/frame_0000.webp .. frame_0287.webp
       public/animations/robot-final/mobile/frame_0000.webp .. frame_0287.webp
       public/animations/robot-final/manifest.json
  6. Generate validation composites on pure white (#FFFFFF) and dark navy (#090D18)
     when --validate-dir is provided.

Usage:
  python3 scripts/process-robot-frames.py
  python3 scripts/process-robot-frames.py --calibration path/to/calibration.json
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import struct
import subprocess
import zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SOURCE_VIDEO = ROOT / "assets" / "source" / "Robot_typing_on_laptop_6be8fa47_1080p.mp4"
PROCESSED_BASE = ROOT / "assets" / "processed" / "robot-final"
RAW_DIR = PROCESSED_BASE / "raw-frames"
MASTER_ALPHA_DIR = PROCESSED_BASE / "transparent-frames"
META_PATH = PROCESSED_BASE / "pipeline-meta.json"
DEFAULT_CALIBRATION_PATH = PROCESSED_BASE / "screen-calibration.json"

PUBLIC_BASE = ROOT / "public" / "animations" / "robot-final"
DESKTOP_DIR = PUBLIC_BASE / "desktop"
MOBILE_DIR = PUBLIC_BASE / "mobile"
OCCLUSION_DIR = PUBLIC_BASE / "occlusion"
POSTER_PATH = PUBLIC_BASE / "poster.webp"
POSTER_COMPLETE_PATH = PUBLIC_BASE / "poster-complete.webp"
MANIFEST_PATH = PUBLIC_BASE / "manifest.json"

# Target runtime dimensions preserving the shared crop aspect ratio.
# Computed dynamically from the exact measured shared crop box (rounded to even integers).
DESKTOP_MAX_DIM = 864
MOBILE_MAX_DIM = 512

# Safety padding added around the union foreground bounding box (in source pixels).
CROP_PAD_X = 36
CROP_PAD_TOP = 32
CROP_PAD_BOTTOM = 28

# Verified animation timeline in seconds (aligned to 24 FPS native frame indices):
# - 0.00 - 0.50s (frames 0..11): still startup / editor initialized with blinking cursor
# - 0.50 - 7.00s (frames 12..167): continuous typing bursts across keyboard
# - 7.00 - 8.25s (frames 168..197): hands settle / auto-save & validate source
# - 8.25 - 9.00s (frames 198..215): preview iframe ready & subtle transition
# - 9.00 - 12.00s (frames 216..287): reveal live rendered website; robot smiles at completion
DEFAULT_TIMELINE = {
    "readyEndSec": 0.5,
    "typingStartSec": 0.5,
    "typingEndSec": 7.0,
    "savingEndSec": 8.25,
    "renderingEndSec": 9.0,
    "inspectingEndSec": 11.25,
    "completeSec": 12.0,
}


def probe_video(video_path: Path) -> dict[str, Any]:
    cmd = [
        "ffprobe",
        "-v",
        "quiet",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(video_path),
    ]
    raw = subprocess.check_output(cmd)
    info = json.loads(raw)
    video_stream = next(
        (s for s in info.get("streams", []) if s.get("codec_type") == "video"),
        None,
    )
    if video_stream is None:
        raise RuntimeError(f"No video stream found in {video_path}")

    num, den = video_stream["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    return {
        "width": int(video_stream["width"]),
        "height": int(video_stream["height"]),
        "fps": fps,
        "durationSec": float(video_stream.get("duration") or info["format"]["duration"]),
        "nbFrames": int(video_stream.get("nb_frames", 0)),
        "codec": video_stream.get("codec_name", ""),
        "pixFmt": video_stream.get("pix_fmt", ""),
        "hasAudio": any(s.get("codec_type") == "audio" for s in info.get("streams", [])),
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


def write_png_rgb(path: Path, rgb: np.ndarray, compress_level: int = 4) -> None:
    h, w, _ = rgb.shape
    raw = b"".join(b"\x00" + rgb[y].tobytes() for y in range(h))

    def chunk(ctype: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + ctype
            + data
            + struct.pack(">I", zlib.crc32(ctype + data) & 0xFFFFFFFF)
        )

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(raw, compress_level))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(png_bytes)


def chroma_key_and_despill(rgb: np.ndarray) -> np.ndarray:
    """
    Adaptive per-frame studio green chroma-key, shadow removal, edge color
    decontamination, anti-magenta guard, and selective green spill suppression.
    """
    h, w, _ = rgb.shape
    f = rgb.astype(np.float32)
    r, g, b = f[:, :, 0], f[:, :, 1], f[:, :, 2]

    # Sample clean left and right studio background margins per row to track vertical gradient
    left_margin = f[:, 20:min(100, w), :]
    right_margin = f[:, max(0, w - 100):w - 20, :]
    bg_row = np.median(np.concatenate([left_margin, right_margin], axis=1), axis=1)

    pad = 12
    padded = np.pad(bg_row, ((pad, pad), (0, 0)), mode="edge")
    csum = np.cumsum(padded, axis=0)
    bg_smooth = (csum[2 * pad:] - np.vstack([np.zeros((1, 3)), csum[:-2 * pad - 1]]))[:h] / (
        2 * pad + 1
    )

    bg_r = bg_smooth[:, 0:1]
    bg_g = bg_smooth[:, 1:2]
    bg_b = bg_smooth[:, 2:3]

    max_rb = np.maximum(r, b)
    excess_max = g - max_rb
    g_ratio = (g - max_rb) / np.maximum(g, 18.0)

    # Primary color-difference ramp (preserves white armor, dark grey laptop, mug, hands)
    lo_abs, hi_abs = 9.0, 38.0
    a_abs = np.clip((hi_abs - excess_max) / (hi_abs - lo_abs), 0.0, 1.0)

    # Secondary chromatic-ratio ramp catches darker green cast shadows on the studio floor
    # while leaving dark neutral grey/black wheels & shadows intact
    a_shadow = np.clip((0.40 - g_ratio) / (0.40 - 0.14), 0.0, 1.0)

    alpha = np.where(
        g > 32.0,
        np.minimum(a_abs, np.maximum(a_shadow, (excess_max < 10.0).astype(np.float32))),
        a_abs,
    )

    # Protect solid non-green core pixels including blue LEDs (b > g & b > r)
    solid_protect = (excess_max <= 6.0) | ((b > g) & (b > r))
    alpha = np.where(solid_protect, 1.0, alpha)

    # Remove pixels matching the sampled studio green gradient tightly
    bg_dist = np.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)
    alpha = np.where(bg_dist < 20.0, 0.0, alpha)

    # Clean tiny dust at extremes while preserving smooth AA edges and desk sled fade
    alpha = np.clip(alpha, 0.0, 1.0)
    alpha = np.where(alpha < 0.03, 0.0, np.where(alpha > 0.985, 1.0, alpha))

    # Edge color decontamination (conservative floor avoids overshoot into magenta on fades)
    edge_mask = (alpha > 0.0) & (alpha < 0.995)
    safe_a = np.maximum(alpha, 0.18)
    out_r = np.where(edge_mask, np.clip((r - (1.0 - alpha) * bg_r) / safe_a, 0.0, 255.0), r)
    out_g = np.where(edge_mask, np.clip((g - (1.0 - alpha) * bg_g) / safe_a, 0.0, 255.0), g)
    out_b = np.where(edge_mask, np.clip((b - (1.0 - alpha) * bg_b) / safe_a, 0.0, 255.0), b)

    # Selective green spill suppression
    out_max_rb = np.maximum(out_r, out_b)
    out_avg_rb = 0.5 * (out_r + out_b)
    has_spill = (out_g > out_max_rb) & (alpha > 0.0)
    spill_limit = np.maximum(out_avg_rb + 1.5, out_max_rb)
    spill = np.clip(out_g - spill_limit, 0.0, 255.0)
    out_g = np.where(has_spill, spill_limit, out_g)

    # Anti-magenta guard on semi-transparent green-unmixed fringes (e.g. desk sled fade)
    is_not_blue_led = (b - r) < 25.0
    neutralize_w = np.where(
        edge_mask & (excess_max > 10.0) & is_not_blue_led,
        np.clip(
            (1.0 - alpha) * 1.15 + np.clip((excess_max - 14.0) / 30.0, 0.0, 1.0) * 0.6,
            0.0,
            1.0,
        ),
        0.0,
    )
    lum = 0.2126 * out_r + 0.7152 * out_g + 0.0722 * out_b
    out_r = out_r * (1.0 - neutralize_w) + lum * neutralize_w
    out_g = out_g * (1.0 - neutralize_w) + lum * neutralize_w
    out_b = out_b * (1.0 - neutralize_w) + lum * neutralize_w

    # Luminance recovery for solid white bounce surfaces only
    bounce = has_spill & (alpha > 0.75) & is_not_blue_led
    out_r = np.where(bounce, np.clip(out_r + spill * 0.08, 0.0, 255.0), out_r)
    out_b = np.where(bounce, np.clip(out_b + spill * 0.08, 0.0, 255.0), out_b)

    rb_exceed = np.maximum(out_r - out_g, out_b - out_g)
    mag_mask = edge_mask & (excess_max > 8.0) & is_not_blue_led & (rb_exceed > 3.0)
    gray_ref = np.minimum(np.maximum(out_g, 0.0), out_avg_rb)
    out_r = np.where(mag_mask, 0.2 * out_r + 0.8 * gray_ref, out_r)
    out_b = np.where(mag_mask, 0.2 * out_b + 0.8 * gray_ref, out_b)
    out_g = np.where(mag_mask, 0.2 * out_g + 0.8 * gray_ref, out_g)

    # Zero RGB inside fully transparent pixels for clean PNG/WebP compression
    zero = alpha <= 0.0
    out_r = np.where(zero, 0.0, out_r)
    out_g = np.where(zero, 0.0, out_g)
    out_b = np.where(zero, 0.0, out_b)

    return np.stack([out_r, out_g, out_b, alpha * 255.0], axis=-1).clip(0, 255).astype(np.uint8)


def _master_worker(args: tuple[int, str, str, int, int]) -> tuple[int, int, int, int, int]:
    idx, rgb_stream_path, out_png_path, w, h = args
    frame_bytes = h * w * 3
    rgb = np.fromfile(
        rgb_stream_path, dtype=np.uint8, count=frame_bytes, offset=idx * frame_bytes
    ).reshape(h, w, 3)
    rgba = chroma_key_and_despill(rgb)
    write_png_rgba(Path(out_png_path), rgba, compress_level=4)

    # Measure foreground alpha bounds (> 16 excludes faint single-pixel edge dust)
    ys, xs = np.where(rgba[:, :, 3] > 16)
    if len(xs) == 0:
        return idx, w, h, 0, 0
    return idx, int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def _webp_worker(
    args: tuple[int, str, str, str, tuple[int, int, int, int], tuple[int, int], tuple[int, int]]
) -> int:
    idx, master_png, desktop_out, mobile_out, crop_rect, desk_wh, mob_wh = args
    cx, cy, cw, ch = crop_rect
    dw, dh = desk_wh
    mw, mh = mob_wh

    subprocess.run(
        [
            "cwebp",
            "-quiet",
            "-crop",
            str(cx),
            str(cy),
            str(cw),
            str(ch),
            "-resize",
            str(dw),
            str(dh),
            "-q",
            "78",
            "-alpha_q",
            "90",
            "-m",
            "5",
            master_png,
            "-o",
            desktop_out,
        ],
        check=True,
    )
    subprocess.run(
        [
            "cwebp",
            "-quiet",
            "-crop",
            str(cx),
            str(cy),
            str(cw),
            str(ch),
            "-resize",
            str(mw),
            str(mh),
            "-q",
            "72",
            "-alpha_q",
            "86",
            "-m",
            "5",
            master_png,
            "-o",
            mobile_out,
        ],
        check=True,
    )
    return idx


def compute_typing_energy_curve(
    frame_count: int, fps: float, typing_start_sec: float, typing_end_sec: float
) -> list[float]:
    """
    Derive a smooth, monotonically non-decreasing cumulative typing progress curve [0..1]
    from actual measured keyboard hand motion between typing_start_sec and typing_end_sec.
    """
    start_idx = max(0, int(round(typing_start_sec * fps)))
    end_idx = min(frame_count - 1, int(round(typing_end_sec * fps)))
    if end_idx <= start_idx:
        return [0.0, 1.0]

    # Decode ROI over hands/keyboard (x=880..1180, y=460..610) downscaled for speed
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(SOURCE_VIDEO),
            "-vsync",
            "0",
            "-vf",
            "crop=300:150:880:460,scale=150:75",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "pipe:1",
        ],
        capture_output=True,
        check=True,
    )
    roi = np.frombuffer(proc.stdout, dtype=np.uint8).reshape(frame_count, 75, 150, 3).astype(np.float32)
    energies = [0.0]
    for i in range(start_idx + 1, end_idx + 1):
        diff = float(np.mean(np.abs(roi[i] - roi[i - 1])))
        # Blend base steady pace with measured burst energy so code never completely freezes mid-stroke
        energies.append(0.35 + diff)

    cumulative = np.cumsum(energies)
    norm = cumulative / max(cumulative[-1], 1e-6)
    norm[0] = 0.0
    norm[-1] = 1.0
    return [round(float(v), 5) for v in norm]


def build_occlusion_sprites(
    corners_px: dict[str, dict[str, float]],
    crop_rect: tuple[int, int, int, int],
    frame_count: int,
    src_w: int,
    src_h: int,
) -> dict[str, Any] | None:
    """
    Generate tiny feathered RGBA occlusion sprites ONLY for frames where a robot fingertip
    passes strictly in front of the calibrated inner laptop display polygon.
    """
    if OCCLUSION_DIR.exists():
        shutil.rmtree(OCCLUSION_DIR)

    # Focus ROI tightly around the lower-left bezel corner where fingertip grazes
    roi_x0, roi_y0, roi_w, roi_h = 1140, 532, 32, 32
    dst = np.array(
        [
            [corners_px["topLeft"]["x"], corners_px["topLeft"]["y"]],
            [corners_px["topRight"]["x"], corners_px["topRight"]["y"]],
            [corners_px["bottomRight"]["x"], corners_px["bottomRight"]["y"]],
            [corners_px["bottomLeft"]["x"], corners_px["bottomLeft"]["y"]],
        ],
        dtype=np.float64,
    )
    yy, xx = np.mgrid[roi_y0:roi_y0 + roi_h, roi_x0:roi_x0 + roi_w]
    inside = np.ones((roi_h, roi_w), dtype=bool)
    for i in range(4):
        x1, y1 = dst[i]
        x2, y2 = dst[(i + 1) % 4]
        inside &= ((x2 - x1) * (yy - y1) - (y2 - y1) * (xx - x1)) >= 0

    matched_frames: list[int] = []
    for idx in range(frame_count):
        raw_path = RAW_DIR / f"frame_{idx:04d}.png"
        raw = subprocess.check_output(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(raw_path),
                "-vf",
                f"crop={roi_w}:{roi_h}:{roi_x0}:{roi_y0}",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                "pipe:1",
            ]
        )
        rgb = np.frombuffer(raw, dtype=np.uint8).reshape(roi_h, roi_w, 3).astype(np.float32)
        lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

        # White fingertip is bright (> 72), whereas dark laptop display panel is ~36..45
        alpha = np.clip((lum - 54.0) / 28.0, 0.0, 1.0)
        # Keep only pixels strictly inside the screen polygon so we never redraw the bezel
        alpha = np.where(inside, alpha, 0.0)
        if int((alpha > 0.35).sum()) < 2:
            continue

        OCCLUSION_DIR.mkdir(parents=True, exist_ok=True)
        alpha = np.where(alpha < 0.05, 0.0, alpha)
        rgba = np.zeros((roi_h, roi_w, 4), dtype=np.uint8)
        rgba[:, :, :3] = np.where(alpha[:, :, None] > 0, rgb, 0).clip(0, 255).astype(np.uint8)
        rgba[:, :, 3] = (alpha * 255.0).clip(0, 255).astype(np.uint8)

        tmp_png = OCCLUSION_DIR / f"_tmp_{idx:04d}.png"
        out_webp = OCCLUSION_DIR / f"frame_{idx:04d}.webp"
        write_png_rgba(tmp_png, rgba, compress_level=6)
        subprocess.run(
            ["cwebp", "-quiet", "-lossless", str(tmp_png), "-o", str(out_webp)],
            check=True,
        )
        tmp_png.unlink(missing_ok=True)
        matched_frames.append(idx)

    if not matched_frames:
        return None

    cx, cy, cw, ch = crop_rect
    return {
        "pattern": "/animations/robot-final/occlusion/frame_{index}.webp",
        "frames": matched_frames,
        "rectNormalized": {
            "x": round((roi_x0 - cx) / cw, 6),
            "y": round((roi_y0 - cy) / ch, 6),
            "width": round(roi_w / cw, 6),
            "height": round(roi_h / ch, 6),
        },
        "sourceRectPx": {"x": roi_x0, "y": roi_y0, "width": roi_w, "height": roi_h},
    }


def compute_shared_crop(
    bbox: tuple[int, int, int, int], src_w: int, src_h: int
) -> tuple[int, int, int, int]:
    min_x, min_y, max_x, max_y = bbox
    x0 = max(0, min_x - CROP_PAD_X)
    y0 = max(0, min_y - CROP_PAD_TOP)
    x1 = min(src_w, max_x + 1 + CROP_PAD_X)
    y1 = min(src_h, max_y + 1 + CROP_PAD_BOTTOM)

    # Round crop dimensions up to even integers without going out of bounds
    cw = x1 - x0
    ch = y1 - y0
    if cw % 2 != 0:
        if x1 < src_w:
            cw += 1
        elif x0 > 0:
            x0 -= 1
            cw += 1
        else:
            cw -= 1
    if ch % 2 != 0:
        if y1 < src_h:
            ch += 1
        elif y0 > 0:
            y0 -= 1
            ch += 1
        else:
            ch -= 1
    return x0, y0, cw, ch


def scale_to_max_dim(w: int, h: int, max_dim: int) -> tuple[int, int]:
    if w >= h:
        sw = max_dim
        sh = round(h * max_dim / w)
    else:
        sh = max_dim
        sw = round(w * max_dim / h)
    # Keep even dimensions for clean encoder handling
    sw = max(2, sw - (sw % 2))
    sh = max(2, sh - (sh % 2))
    return sw, sh


def transform_point_to_crop(
    pt: dict[str, float], crop_rect: tuple[int, int, int, int]
) -> dict[str, float]:
    cx, cy, cw, ch = crop_rect
    return {
        "x": round((pt["x"] - cx) / cw, 6),
        "y": round((pt["y"] - cy) / ch, 6),
    }


def load_calibration(path: Path, src_w: int, src_h: int) -> dict[str, Any] | None:
    if not path.exists():
        return None
    data = json.loads(path.read_text())
    if data.get("sourceWidth") != src_w or data.get("sourceHeight") != src_h:
        raise ValueError(
            f"Calibration dimensions mismatch: expected {src_w}x{src_h}, got "
            f"{data.get('sourceWidth')}x{data.get('sourceHeight')}"
        )
    return data


def read_alpha_bbox_png_via_ffmpeg(png_path: Path, w: int, h: int) -> tuple[int, int, int, int]:
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(png_path),
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgba",
            "pipe:1",
        ]
    )
    rgba = np.frombuffer(raw, dtype=np.uint8).reshape(h, w, 4)
    ys, xs = np.where(rgba[:, :, 3] > 16)
    if len(xs) == 0:
        return w, h, 0, 0
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def _composite_rgb(rgba: np.ndarray, bg: tuple[int, int, int]) -> np.ndarray:
    a = rgba[:, :, 3:4].astype(np.float32) / 255.0
    fg = rgba[:, :, :3].astype(np.float32)
    bg_arr = np.array(bg, dtype=np.float32).reshape(1, 1, 3)
    return (fg * a + bg_arr * (1.0 - a)).clip(0, 255).astype(np.uint8)


def write_validation_composites(
    out_dir: Path, frame_indices: list[int], w: int, h: int
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    for idx in frame_indices:
        png_path = MASTER_ALPHA_DIR / f"frame_{idx:04d}.png"
        if not png_path.exists():
            continue
        raw = subprocess.check_output(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(png_path),
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgba",
                "pipe:1",
            ]
        )
        rgba = np.frombuffer(raw, dtype=np.uint8).reshape(h, w, 4)
        write_png_rgb(out_dir / f"frame_{idx:04d}_white.png", _composite_rgb(rgba, (255, 255, 255)))
        write_png_rgb(out_dir / f"frame_{idx:04d}_navy.png", _composite_rgb(rgba, (9, 13, 24)))


def main() -> None:
    parser = argparse.ArgumentParser(description="Process robot green-screen video into transparent assets.")
    parser.add_argument("--force-masters", action="store_true", help="Regenerate raw and transparent PNG masters.")
    parser.add_argument("--skip-webp", action="store_true", help="Only extract & key master PNGs and measure union bounds.")
    parser.add_argument("--calibration", type=Path, default=DEFAULT_CALIBRATION_PATH, help="Screen calibration JSON path.")
    parser.add_argument("--validate-dir", type=Path, default=None, help="Optional folder to write white/navy validation PNGs.")
    args = parser.parse_args()

    if not SOURCE_VIDEO.exists():
        raise FileNotFoundError(f"Source video not found: {SOURCE_VIDEO}")

    meta = probe_video(SOURCE_VIDEO)
    src_w, src_h, fps = meta["width"], meta["height"], meta["fps"]
    print(
        f"Source video: {SOURCE_VIDEO.name} | {src_w}x{src_h} @ {fps:.3f} FPS | "
        f"{meta['durationSec']:.3f}s | {meta['nbFrames']} frames | codec={meta['codec']} | audio={meta['hasAudio']}"
    )

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    MASTER_ALPHA_DIR.mkdir(parents=True, exist_ok=True)

    # Step 1: Extract ALL raw PNG masters at native frame rate
    existing_raw = sorted(RAW_DIR.glob("frame_*.png"))
    if args.force_masters or len(existing_raw) != meta["nbFrames"]:
        if args.force_masters:
            for p in existing_raw:
                p.unlink()
        print(f"Extracting all {meta['nbFrames']} raw PNG master frames...")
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
                "-start_number",
                "0",
                str(RAW_DIR / "frame_%04d.png"),
            ],
            check=True,
        )
        existing_raw = sorted(RAW_DIR.glob("frame_*.png"))

    frame_count = len(existing_raw)
    if frame_count == 0:
        raise RuntimeError("No frames extracted from source video.")
    print(f"Verified raw PNG master count: {frame_count} ({existing_raw[0].name} .. {existing_raw[-1].name})")

    # Step 2: Key all transparent PNG masters + measure exact union bounding box
    max_workers = max(1, min(os.cpu_count() or 4, 8))
    existing_master = sorted(MASTER_ALPHA_DIR.glob("frame_*.png"))
    if args.force_masters or len(existing_master) != frame_count or not META_PATH.exists():
        if args.force_masters:
            for p in existing_master:
                p.unlink()

        tmp_rgb = PROCESSED_BASE / "_tmp_stream.rgb"
        tmp_rgb.unlink(missing_ok=True)
        print("Decoding source video to contiguous RGB24 stream for deterministic chroma keying...")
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
                str(tmp_rgb),
            ],
            check=True,
        )

        print(f"Keying {frame_count} transparent RGBA master PNG frames using {max_workers} workers...")
        jobs = [
            (
                i,
                str(tmp_rgb),
                str(MASTER_ALPHA_DIR / f"frame_{i:04d}.png"),
                src_w,
                src_h,
            )
            for i in range(frame_count)
        ]
        with ProcessPoolExecutor(max_workers=max_workers) as pool:
            bboxes = list(pool.map(_master_worker, jobs))
        tmp_rgb.unlink(missing_ok=True)

        union_min_x = min(b[1] for b in bboxes)
        union_min_y = min(b[2] for b in bboxes)
        union_max_x = max(b[3] for b in bboxes)
        union_max_y = max(b[4] for b in bboxes)

        # Sample studio background hex from top-left of frame 0
        raw0 = subprocess.check_output(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(RAW_DIR / "frame_0000.png"),
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                "pipe:1",
            ]
        )
        arr0 = np.frombuffer(raw0, dtype=np.uint8).reshape(src_h, src_w, 3)
        bg_med = np.median(arr0[20:100, 20:120].reshape(-1, 3), axis=0).astype(int)
        bg_hex = f"#{bg_med[0]:02X}{bg_med[1]:02X}{bg_med[2]:02X}"

        crop_rect = compute_shared_crop(
            (union_min_x, union_min_y, union_max_x, union_max_y), src_w, src_h
        )
        pipeline_meta = {
            "source": {
                "path": str(SOURCE_VIDEO.relative_to(ROOT)),
                "width": src_w,
                "height": src_h,
                "fps": fps,
                "durationSec": round(frame_count / fps, 4),
                "totalFrames": frame_count,
                "backgroundColorHex": bg_hex,
                "codec": meta["codec"],
                "hasAudio": meta["hasAudio"],
            },
            "unionForegroundBounds": {
                "minX": union_min_x,
                "minY": union_min_y,
                "maxX": union_max_x,
                "maxY": union_max_y,
                "width": union_max_x - union_min_x + 1,
                "height": union_max_y - union_min_y + 1,
            },
            "crop": {
                "x": crop_rect[0],
                "y": crop_rect[1],
                "width": crop_rect[2],
                "height": crop_rect[3],
                "padX": CROP_PAD_X,
                "padTop": CROP_PAD_TOP,
                "padBottom": CROP_PAD_BOTTOM,
            },
        }
        META_PATH.write_text(json.dumps(pipeline_meta, indent=2) + "\n")
        print(f"Saved {frame_count} transparent PNG masters and union bounds to {META_PATH}")
    else:
        pipeline_meta = json.loads(META_PATH.read_text())
        c = pipeline_meta["crop"]
        crop_rect = (c["x"], c["y"], c["width"], c["height"])
        print(f"Reusing existing {len(existing_master)} transparent PNG masters.")

    print(
        f"Union foreground bounds: {pipeline_meta['unionForegroundBounds']}\n"
        f"Shared crop rectangle:   x={crop_rect[0]}, y={crop_rect[1]}, w={crop_rect[2]}, h={crop_rect[3]}"
    )

    if args.validate_dir is not None:
        sample_indices = [0, 48, 96, 144, 192, 240, frame_count - 1]
        print(f"Writing white/navy validation composites to {args.validate_dir}...")
        write_validation_composites(args.validate_dir, sample_indices, src_w, src_h)

    if args.skip_webp:
        return

    # Step 3: Export optimized WebP runtime sequences using ONE shared crop rectangle
    desk_wh = scale_to_max_dim(crop_rect[2], crop_rect[3], DESKTOP_MAX_DIM)
    mob_wh = scale_to_max_dim(crop_rect[2], crop_rect[3], MOBILE_MAX_DIM)

    if DESKTOP_DIR.exists():
        shutil.rmtree(DESKTOP_DIR)
    if MOBILE_DIR.exists():
        shutil.rmtree(MOBILE_DIR)
    DESKTOP_DIR.mkdir(parents=True, exist_ok=True)
    MOBILE_DIR.mkdir(parents=True, exist_ok=True)

    print(
        f"Encoding {frame_count} transparent WebP frames: "
        f"desktop={desk_wh[0]}x{desk_wh[1]}, mobile={mob_wh[0]}x{mob_wh[1]}..."
    )
    webp_jobs = [
        (
            i,
            str(MASTER_ALPHA_DIR / f"frame_{i:04d}.png"),
            str(DESKTOP_DIR / f"frame_{i:04d}.webp"),
            str(MOBILE_DIR / f"frame_{i:04d}.webp"),
            crop_rect,
            desk_wh,
            mob_wh,
        )
        for i in range(frame_count)
    ]
    with ProcessPoolExecutor(max_workers=max_workers) as pool:
        list(pool.map(_webp_worker, webp_jobs))

    # Copy frame_0000 and final frame as immediate static transparent posters
    shutil.copy2(DESKTOP_DIR / "frame_0000.webp", POSTER_PATH)
    shutil.copy2(DESKTOP_DIR / f"frame_{frame_count - 1:04d}.webp", POSTER_COMPLETE_PATH)

    desktop_bytes = sum(p.stat().st_size for p in DESKTOP_DIR.glob("*.webp"))
    mobile_bytes = sum(p.stat().st_size for p in MOBILE_DIR.glob("*.webp"))
    poster_bytes = POSTER_PATH.stat().st_size

    # Step 4: Transform calibrated laptop screen coordinates from source (1920x1080) -> shared crop [0..1]
    calib = load_calibration(args.calibration, src_w, src_h)
    if calib is None:
        raise FileNotFoundError(
            f"Missing screen calibration file: {args.calibration}. "
            "Run scripts/calibrate-robot-screen.py first."
        )

    screen_keyframes = []
    for kf in calib["keyframes"]:
        pts = kf["cornersPx"]
        screen_keyframes.append(
            {
                "frameIndex": int(kf["frameIndex"]),
                "sourceFrame": int(kf["frameIndex"]),
                "topLeft": transform_point_to_crop(pts["topLeft"], crop_rect),
                "topRight": transform_point_to_crop(pts["topRight"], crop_rect),
                "bottomRight": transform_point_to_crop(pts["bottomRight"], crop_rect),
                "bottomLeft": transform_point_to_crop(pts["bottomLeft"], crop_rect),
            }
        )

    duration_sec = round(frame_count / fps, 4)
    timeline = dict(DEFAULT_TIMELINE)
    timeline["completeSec"] = duration_sec

    print("Computing keyboard motion typing-energy curve...")
    typing_curve = compute_typing_energy_curve(
        frame_count, fps, timeline["typingStartSec"], timeline["typingEndSec"]
    )

    print("Generating fingertip occlusion sprites for frames overlapping the screen corner...")
    occlusion = build_occlusion_sprites(
        calib["keyframes"][0]["cornersPx"], crop_rect, frame_count, src_w, src_h
    )
    occlusion_bytes = (
        sum(p.stat().st_size for p in OCCLUSION_DIR.glob("*.webp"))
        if OCCLUSION_DIR.exists()
        else 0
    )

    manifest = {
        "version": 2,
        "source": pipeline_meta["source"],
        "unionForegroundBounds": pipeline_meta["unionForegroundBounds"],
        "crop": pipeline_meta["crop"],
        "fps": fps,
        "frameCount": frame_count,
        "indexStart": 0,
        "durationSec": duration_sec,
        "width": desk_wh[0],
        "height": desk_wh[1],
        "mobileWidth": mob_wh[0],
        "mobileHeight": mob_wh[1],
        "pattern": "/animations/robot-final/desktop/frame_{index}.webp",
        "mobilePattern": "/animations/robot-final/mobile/frame_{index}.webp",
        "posterUrl": "/animations/robot-final/poster.webp",
        "completePosterUrl": "/animations/robot-final/poster-complete.webp",
        "sizesBytes": {
            "desktopTotal": desktop_bytes,
            "mobileTotal": mobile_bytes,
            "occlusionTotal": occlusion_bytes,
            "posterBytes": poster_bytes,
        },
        "timeline": timeline,
        "typingCurve": typing_curve,
        "screenCalibration": {
            "mode": calib.get("mode", "stationary"),
            "virtualWidth": calib.get("virtualWidth", 260),
            "virtualHeight": calib.get("virtualHeight", 320),
            "innerBezelCornersPx": calib["keyframes"][0]["cornersPx"],
        },
        "screenKeyframes": screen_keyframes,
        "occlusion": occlusion,
    }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Desktop WebP total:   {desktop_bytes / (1024 * 1024):.2f} MB ({desktop_bytes // frame_count:,} B/frame avg)")
    print(f"Mobile WebP total:    {mobile_bytes / (1024 * 1024):.2f} MB ({mobile_bytes // frame_count:,} B/frame avg)")
    print(f"Occlusion WebP total: {occlusion_bytes / 1024:.1f} KB ({len(occlusion['frames']) if occlusion else 0} frames)")
    print(f"Poster WebP size:     {poster_bytes / 1024:.1f} KB")
    print(f"Wrote manifest to {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
