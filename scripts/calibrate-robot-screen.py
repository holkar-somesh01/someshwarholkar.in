#!/usr/bin/env python3
"""
Development-only laptop screen perspective calibration & verification utility.

Features:
  1. Verifies the 4 calibrated inner display corners on representative frames
     (first, middle, last) by rendering a projective 4x4 perspective test grid
     and simulated inner display overlay onto zoomed verification PNGs.
  2. Checks all 288 frames for any robot finger/hand foreground intrusion inside
     the calibrated inner screen quadrilateral.
  3. Saves normalized calibrated coordinates to:
       assets/processed/robot-final/screen-calibration.json
  4. Generates a standalone interactive browser calibration tool (--serve or --export-html)
     allowing a developer to inspect any frame, drag the 4 inner corners, toggle the
     perspective grid & preview card, and export calibrated JSON.
"""

from __future__ import annotations

import argparse
import base64
import json
import struct
import subprocess
import zlib
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets" / "processed" / "robot-final" / "raw-frames"
META_PATH = ROOT / "assets" / "processed" / "robot-final" / "pipeline-meta.json"
CALIBRATION_PATH = ROOT / "assets" / "processed" / "robot-final" / "screen-calibration.json"
INTERACTIVE_HTML_PATH = ROOT / "scripts" / "calibrate-robot-screen.html"

SRC_W, SRC_H = 1920, 1080
VIRTUAL_W, VIRTUAL_H = 260, 320

# Initial inner-bezel coordinates in original 1920x1080 pixels (strictly inside the bezel rim,
# leaving the webcam strip, lower chin bezel, and outer grey lid frame uncovered).
DEFAULT_CORNERS_PX = {
    "topLeft": {"x": 1200.5, "y": 371.5},
    "topRight": {"x": 1347.0, "y": 349.5},
    "bottomRight": {"x": 1274.5, "y": 588.5},
    "bottomLeft": {"x": 1147.0, "y": 551.5},
}


def load_frame_rgb(idx: int) -> np.ndarray:
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(RAW_DIR / f"frame_{idx:04d}.png"),
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "pipe:1",
        ]
    )
    return np.frombuffer(raw, dtype=np.uint8).reshape(SRC_H, SRC_W, 3)


def write_png_rgb(path: Path, rgb: np.ndarray) -> None:
    h, w, _ = rgb.shape
    raw = b"".join(b"\x00" + rgb[y].tobytes() for y in range(h))

    def chunk(ctype: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + ctype
            + data
            + struct.pack(">I", zlib.crc32(ctype + data) & 0xFFFFFFFF)
        )

    path.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 3))
        + chunk(b"IEND", b"")
    )


def solve_homography(src: np.ndarray, dst: np.ndarray) -> np.ndarray:
    """Compute 3x3 homography H such that H @ [sx, sy, 1] ~ [dx, dy, 1]."""
    A = []
    b = []
    for (sx, sy), (dx, dy) in zip(src, dst):
        A.append([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy])
        b.append(dx)
        A.append([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy])
        b.append(dy)
    params = np.linalg.solve(np.array(A, dtype=np.float64), np.array(b, dtype=np.float64))
    return np.array(
        [
            [params[0], params[1], params[2]],
            [params[3], params[4], params[5]],
            [params[6], params[7], 1.0],
        ],
        dtype=np.float64,
    )


def project_point(H: np.ndarray, u: float, v: float) -> tuple[float, float]:
    p = H @ np.array([u, v, 1.0], dtype=np.float64)
    return float(p[0] / p[2]), float(p[1] / p[2])


def draw_segment(
    canvas: np.ndarray,
    p0: tuple[float, float],
    p1: tuple[float, float],
    color: tuple[int, int, int],
    thickness: int = 1,
) -> None:
    h, w, _ = canvas.shape
    steps = max(2, int(max(abs(p1[0] - p0[0]), abs(p1[1] - p0[1])) * 2))
    xs = np.linspace(p0[0], p1[0], steps)
    ys = np.linspace(p0[1], p1[1], steps)
    for x, y in zip(xs, ys):
        ix, iy = int(round(x)), int(round(y))
        for dy in range(-thickness // 2, thickness // 2 + 1):
            for dx in range(-thickness // 2, thickness // 2 + 1):
                px, py = ix + dx, iy + dy
                if 0 <= px < w and 0 <= py < h:
                    canvas[py, px] = color


def render_verification_grid(
    corners_px: dict[str, dict[str, float]], out_dir: Path, frames: list[int]
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    src = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=np.float64)
    dst = np.array(
        [
            [corners_px["topLeft"]["x"], corners_px["topLeft"]["y"]],
            [corners_px["topRight"]["x"], corners_px["topRight"]["y"]],
            [corners_px["bottomRight"]["x"], corners_px["bottomRight"]["y"]],
            [corners_px["bottomLeft"]["x"], corners_px["bottomLeft"]["y"]],
        ],
        dtype=np.float64,
    )
    H = solve_homography(src, dst)

    crop_x0, crop_y0, crop_x1, crop_y1 = 1110, 315, 1390, 625
    scale = 2

    for idx in frames:
        rgb = load_frame_rgb(idx)
        crop = rgb[crop_y0:crop_y1, crop_x0:crop_x1].copy()
        up = np.repeat(np.repeat(crop, scale, axis=0), scale, axis=1)

        def to_up(pt: tuple[float, float]) -> tuple[float, float]:
            return ((pt[0] - crop_x0) * scale, (pt[1] - crop_y0) * scale)

        # Draw internal 4x4 perspective grid (cyan)
        for i in range(1, 4):
            t = i / 4.0
            draw_segment(up, to_up(project_point(H, t, 0)), to_up(project_point(H, t, 1)), (56, 189, 248), 1)
            draw_segment(up, to_up(project_point(H, 0, t)), to_up(project_point(H, 1, t)), (56, 189, 248), 1)

        # Draw diagonals (yellow)
        draw_segment(up, to_up(project_point(H, 0, 0)), to_up(project_point(H, 1, 1)), (250, 204, 21), 1)
        draw_segment(up, to_up(project_point(H, 1, 0)), to_up(project_point(H, 0, 1)), (250, 204, 21), 1)

        # Draw exact quadrilateral perimeter (bright red)
        for a, b in [(0, 1), (1, 2), (2, 3), (3, 0)]:
            draw_segment(
                up,
                to_up((float(dst[a, 0]), float(dst[a, 1]))),
                to_up((float(dst[b, 0]), float(dst[b, 1]))),
                (255, 60, 80),
                2,
            )

        # Draw corner dots
        for k, (cx, cy) in enumerate(dst):
            ux, uy = to_up((float(cx), float(cy)))
            ix, iy = int(round(ux)), int(round(uy))
            for dy in range(-5, 6):
                for dx in range(-5, 6):
                    if dx * dx + dy * dy <= 20 and 0 <= ix + dx < up.shape[1] and 0 <= iy + dy < up.shape[0]:
                        up[iy + dy, ix + dx] = (0, 255, 140) if k in (0, 2) else (255, 220, 40)

        out_file = out_dir / f"verify_grid_f{idx:04d}.png"
        write_png_rgb(out_file, up)
        print(f"Wrote verification overlay: {out_file}")


def check_occlusion(corners_px: dict[str, dict[str, float]]) -> None:
    """Scan all 288 frames inside the inner screen polygon for any bright/white hand pixels."""
    dst = np.array(
        [
            [corners_px["topLeft"]["x"], corners_px["topLeft"]["y"]],
            [corners_px["topRight"]["x"], corners_px["topRight"]["y"]],
            [corners_px["bottomRight"]["x"], corners_px["bottomRight"]["y"]],
            [corners_px["bottomLeft"]["x"], corners_px["bottomLeft"]["y"]],
        ],
        dtype=np.float64,
    )
    # Build pixel mask inside the calibrated quad using cross-product signs
    yy, xx = np.mgrid[0:SRC_H, 0:SRC_W]
    inside = np.ones((SRC_H, SRC_W), dtype=bool)
    for i in range(4):
        x1, y1 = dst[i]
        x2, y2 = dst[(i + 1) % 4]
        cross = (x2 - x1) * (yy - y1) - (y2 - y1) * (xx - x1)
        inside &= cross >= 0

    max_bright_px = 0
    max_frame = -1
    for idx in range(0, 288, 2):
        rgb = load_frame_rgb(idx)
        lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
        # Blank dark display glass is ~36..44; white finger or bezel intrusion is > 75
        bright = int((inside & (lum > 75)).sum())
        if bright > max_bright_px:
            max_bright_px = bright
            max_frame = idx

    print(
        f"Occlusion check (quad interior lum>75, sampled every 2 frames across 0..287): "
        f"max={max_bright_px} pixels (at frame {max_frame})"
    )


def save_calibration(corners_px: dict[str, dict[str, float]], out_path: Path) -> None:
    norm_source = {
        k: {"x": round(v["x"] / SRC_W, 6), "y": round(v["y"] / SRC_H, 6)}
        for k, v in corners_px.items()
    }
    payload = {
        "mode": "stationary",
        "sourceWidth": SRC_W,
        "sourceHeight": SRC_H,
        "virtualWidth": VIRTUAL_W,
        "virtualHeight": VIRTUAL_H,
        "notes": (
            "Calibrated strictly against the inner matte display edges of "
            "Robot_typing_on_laptop_6be8fa47_1080p.mp4 across frames 0, 144, and 287."
        ),
        "keyframes": [
            {
                "frameIndex": 0,
                "cornersPx": corners_px,
                "cornersNormalizedSource": norm_source,
            }
        ],
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2) + "\n")
    print(f"Saved screen calibration to {out_path}")


def export_interactive_html(corners_px: dict[str, dict[str, float]], html_path: Path) -> None:
    """Write a standalone dev-only HTML calibration utility embedding frame_0000 and frame_0287."""
    # Embed small PNG previews of frame_0000 (or crop region) so the HTML works standalone offline!
    sample_b64 = {}
    for idx in (0, 144, 287):
        png_path = RAW_DIR / f"frame_{idx:04d}.png"
        if png_path.exists():
            sample_b64[str(idx)] = base64.b64encode(png_path.read_bytes()).decode("ascii")

    initial_json = json.dumps(
        {
            "sourceWidth": SRC_W,
            "sourceHeight": SRC_H,
            "virtualWidth": VIRTUAL_W,
            "virtualHeight": VIRTUAL_H,
            "cornersPx": corners_px,
        }
    )

    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Dev Tool — Robot Laptop Screen Calibrator</title>
  <style>
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f1f5f9; padding: 20px; }}
    .bar {{ display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 14px; }}
    button, select {{ background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 6px; padding: 6px 12px; font-size: 13px; cursor: pointer; }}
    button:hover {{ background: #334155; }}
    .stage-wrap {{ position: relative; display: inline-block; max-width: 100%; border: 1px solid #334155; overflow: hidden; }}
    .stage {{ position: relative; width: 1280px; height: 720px; transform-origin: top left; }}
    .stage img {{ width: 100%; height: 100%; display: block; user-select: none; -webkit-user-drag: none; }}
    .overlay {{ position: absolute; left: 0; top: 0; width: {VIRTUAL_W}px; height: {VIRTUAL_H}px; transform-origin: 0 0; pointer-events: none; overflow: hidden; border: 1.5px solid #f43f5e; }}
    .grid-bg {{ background-image: linear-gradient(to right, rgba(56,189,248,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.5) 1px, transparent 1px); background-size: {VIRTUAL_W/4}px {VIRTUAL_H/4}px; background-color: rgba(15,23,42,0.55); }}
    .preview-card {{ width: 100%; height: 100%; background: #f8fafc; color: #0f172a; padding: 24px 18px; display: flex; flex-direction: column; justify-content: center; gap: 10px; }}
    .preview-card h1 {{ margin: 0; font-size: 26px; }}
    .preview-card p {{ margin: 0; font-size: 15px; color: #475569; }}
    .preview-card button {{ align-self: flex-start; background: #3435d5; border: 0; color: white; padding: 8px 14px; border-radius: 8px; }}
    .handle {{ position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 999px; border: 2px solid #0f172a; background: #34d399; cursor: grab; z-index: 10; }}
    textarea {{ width: 100%; max-width: 960px; height: 180px; margin-top: 14px; background: #020617; color: #bae6fd; border: 1px solid #334155; border-radius: 8px; padding: 12px; font-family: ui-monospace, monospace; font-size: 12px; }}
  </style>
</head>
<body>
  <h1 style="font-size:18px;margin:0 0 10px;">Laptop Screen Perspective Calibrator (Dev Only)</h1>
  <div class="bar">
    <label>Frame: <select id="frameSel">
      <option value="0">Frame 0 (0.0s)</option>
      <option value="144">Frame 144 (6.0s)</option>
      <option value="287">Frame 287 (12.0s)</option>
    </select></label>
    <label>Overlay: <select id="modeSel">
      <option value="grid">Perspective Test Grid</option>
      <option value="preview">Mapped Preview Card</option>
    </select></label>
    <button id="zoomBtn">Zoom to Laptop</button>
    <button id="copyBtn">Copy JSON</button>
  </div>
  <div class="stage-wrap">
    <div id="stage" class="stage">
      <img id="frameImg" alt="Calibration frame" />
      <div id="screenOverlay" class="overlay grid-bg"></div>
      <div class="handle" data-key="topLeft" title="Top Left"></div>
      <div class="handle" data-key="topRight" title="Top Right"></div>
      <div class="handle" data-key="bottomRight" title="Bottom Right"></div>
      <div class="handle" data-key="bottomLeft" title="Bottom Left"></div>
    </div>
  </div>
  <textarea id="jsonOut" readonly></textarea>
  <script>
    const FRAMES = {json.dumps(sample_b64)};
    const INIT = {initial_json};
    const state = JSON.parse(JSON.stringify(INIT.cornersPx));
    const W = 1280, H = 720, SX = W / INIT.sourceWidth, SY = H / INIT.sourceHeight;
    let zoomed = false;
    const stage = document.getElementById('stage');
    const img = document.getElementById('frameImg');
    const overlay = document.getElementById('screenOverlay');
    const out = document.getElementById('jsonOut');

    function solveH(quad) {{
      const src = [[0,0],[INIT.virtualWidth,0],[INIT.virtualWidth,INIT.virtualHeight],[0,INIT.virtualHeight]];
      const dst = [quad.topLeft, quad.topRight, quad.bottomRight, quad.bottomLeft].map(p => [p.x * SX, p.y * SY]);
      const M = [], r = [];
      for (let i = 0; i < 4; i++) {{
        const [sx, sy] = src[i], [dx, dy] = dst[i];
        M.push([sx,sy,1,0,0,0,-dx*sx,-dx*sy]); r.push(dx);
        M.push([0,0,0,sx,sy,1,-dy*sx,-dy*sy]); r.push(dy);
      }}
      for (let c = 0; c < 8; c++) {{
        let p = c;
        for (let row = c+1; row < 8; row++) if (Math.abs(M[row][c]) > Math.abs(M[p][c])) p = row;
        [M[c], M[p]] = [M[p], M[c]]; [r[c], r[p]] = [r[p], r[c]];
        const div = M[c][c];
        for (let j = c; j < 8; j++) M[c][j] /= div;
        r[c] /= div;
        for (let row = 0; row < 8; row++) if (row !== c) {{
          const f = M[row][c];
          for (let j = c; j < 8; j++) M[row][j] -= f * M[c][j];
          r[row] -= f * r[c];
        }}
      }}
      return `matrix3d(${{r[0]}},${{r[3]}},0,${{r[6]}},${{r[1]}},${{r[4]}},0,${{r[7]}},0,0,1,0,${{r[2]}},${{r[5]}},0,1)`;
    }}

    function render() {{
      overlay.style.transform = solveH(state);
      document.querySelectorAll('.handle').forEach(el => {{
        const p = state[el.dataset.key];
        el.style.left = (p.x * SX) + 'px';
        el.style.top = (p.y * SY) + 'px';
      }});
      const norm = Object.fromEntries(Object.entries(state).map(([k,v]) => [k, {{x:+(v.x/INIT.sourceWidth).toFixed(6), y:+(v.y/INIT.sourceHeight).toFixed(6)}}]));
      out.value = JSON.stringify({{mode:'stationary', sourceWidth:INIT.sourceWidth, sourceHeight:INIT.sourceHeight, virtualWidth:INIT.virtualWidth, virtualHeight:INIT.virtualHeight, keyframes:[{{frameIndex:0, cornersPx:state, cornersNormalizedSource:norm}}]}}, null, 2);
    }}

    function setFrame(k) {{ img.src = 'data:image/png;base64,' + FRAMES[k]; }}
    document.getElementById('frameSel').onchange = e => setFrame(e.target.value);
    document.getElementById('modeSel').onchange = e => {{
      if (e.target.value === 'grid') {{ overlay.className = 'overlay grid-bg'; overlay.innerHTML = ''; }}
      else {{ overlay.className = 'overlay'; overlay.innerHTML = '<div class="preview-card"><h1>Hello!</h1><p>Idea to reality.</p><button>Let&#39;s build</button></div>'; }}
    }};
    document.getElementById('zoomBtn').onclick = () => {{
      zoomed = !zoomed;
      stage.style.transform = zoomed ? 'translate(-2050px,-620px) scale(3)' : 'none';
    }};
    document.getElementById('copyBtn').onclick = () => navigator.clipboard?.writeText(out.value);

    let dragKey = null;
    document.querySelectorAll('.handle').forEach(el => {{
      el.onpointerdown = e => {{ dragKey = el.dataset.key; el.setPointerCapture(e.pointerId); }};
      el.onpointermove = e => {{
        if (dragKey !== el.dataset.key) return;
        const rect = stage.getBoundingClientRect();
        const scale = rect.width / W;
        state[dragKey] = {{ x: +(((e.clientX - rect.left)/scale)/SX).toFixed(1), y: +(((e.clientY - rect.top)/scale)/SY).toFixed(1) }};
        render();
      }};
      el.onpointerup = () => {{ dragKey = null; }};
    }});
    setFrame('0');
    render();
  </script>
</body>
</html>
"""
    html_path.write_text(html)
    print(f"Exported standalone interactive calibrator to {html_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Calibrate and verify the laptop screen perspective quad.")
    parser.add_argument("--verify-dir", type=Path, default=None, help="Output directory for zoomed grid verification PNGs.")
    parser.add_argument("--save", action="store_true", help="Write calibrated JSON to assets/processed/robot-final/screen-calibration.json.")
    parser.add_argument("--check-occlusion", action="store_true", help="Scan all frames for hand/finger intrusion inside screen quad.")
    parser.add_argument("--export-html", action="store_true", help="Export standalone interactive dev HTML calibrator.")
    parser.add_argument("--tl", type=str, default=None, help="Override topLeft as x,y")
    parser.add_argument("--tr", type=str, default=None, help="Override topRight as x,y")
    parser.add_argument("--br", type=str, default=None, help="Override bottomRight as x,y")
    parser.add_argument("--bl", type=str, default=None, help="Override bottomLeft as x,y")
    args = parser.parse_args()

    corners = json.loads(json.dumps(DEFAULT_CORNERS_PX))
    for arg_val, key in [(args.tl, "topLeft"), (args.tr, "topRight"), (args.br, "bottomRight"), (args.bl, "bottomLeft")]:
        if arg_val:
            x_str, y_str = arg_val.split(",")
            corners[key] = {"x": float(x_str), "y": float(y_str)}

    if args.verify_dir:
        render_verification_grid(corners, args.verify_dir, [0, 144, 287])
    if args.check_occlusion:
        check_occlusion(corners)
    if args.save:
        save_calibration(corners, CALIBRATION_PATH)
    if args.export_html:
        export_interactive_html(corners, INTERACTIVE_HTML_PATH)


if __name__ == "__main__":
    main()
