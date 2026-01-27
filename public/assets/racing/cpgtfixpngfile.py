# cutout_car_alpha.py
# Makes real transparency by removing the checkerboard background.
# Usage: put this script in the folder with your PNGs, then:
#   python cutout_car_alpha.py
#
# Output goes to ./out/ with "_cutout.png" suffix.

import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

def _top_k_colors_quantized(rgb_pixels, k=2, q=8):
    """
    Find top-k most frequent colors after quantizing to reduce noise.
    q=8 means rounding each channel to multiples of 8.
    """
    qp = (rgb_pixels // q) * q
    flat = qp.reshape(-1, 3)

    # Pack RGB into a single int for fast bincount
    packed = (flat[:, 0].astype(np.uint32) << 16) | (flat[:, 1].astype(np.uint32) << 8) | flat[:, 2].astype(np.uint32)
    counts = np.bincount(packed)
    top_idx = np.argsort(counts)[-k:][::-1]

    cols = []
    for p in top_idx:
        r = (p >> 16) & 255
        g = (p >> 8) & 255
        b = p & 255
        cols.append([r, g, b])
    return np.array(cols, dtype=np.float32)

def _flood_fill_border(mask_bool):
    """
    Keep only True pixels connected to the image border (4-connected).
    mask_bool: True = candidate background
    returns: True = background connected to edge
    """
    h, w = mask_bool.shape
    visited = np.zeros((h, w), dtype=bool)

    # Start points: all border pixels that are True
    stack = []
    for x in range(w):
        if mask_bool[0, x]: stack.append((0, x))
        if mask_bool[h - 1, x]: stack.append((h - 1, x))
    for y in range(h):
        if mask_bool[y, 0]: stack.append((y, 0))
        if mask_bool[y, w - 1]: stack.append((y, w - 1))

    # DFS
    while stack:
        y, x = stack.pop()
        if visited[y, x] or not mask_bool[y, x]:
            continue
        visited[y, x] = True
        if y > 0: stack.append((y - 1, x))
        if y < h - 1: stack.append((y + 1, x))
        if x > 0: stack.append((y, x - 1))
        if x < w - 1: stack.append((y, x + 1))

    return visited  # background connected to border

def cutout_transparency(in_path: Path, out_path: Path,
                        border=12, q=8, dist_thresh=28,
                        feather=1.2):
    """
    border: pixels from each edge used to learn bg colors
    q: quantization step for bg color detection
    dist_thresh: smaller = keeps more (safer), larger = removes more bg
    feather: alpha edge blur radius (0 to disable)
    """
    im = Image.open(in_path).convert("RGBA")
    arr = np.array(im, dtype=np.uint8)
    rgb = arr[:, :, :3].astype(np.float32)
    h, w = rgb.shape[:2]

    # Sample border region
    b = max(1, min(border, h // 4, w // 4))
    top = rgb[:b, :, :]
    bot = rgb[h - b:, :, :]
    left = rgb[:, :b, :]
    right = rgb[:, w - b:, :]
    border_pixels = np.concatenate([top.reshape(-1, 3),
                                    bot.reshape(-1, 3),
                                    left.reshape(-1, 3),
                                    right.reshape(-1, 3)], axis=0)

    bg_colors = _top_k_colors_quantized(border_pixels.astype(np.uint8), k=2, q=q)  # shape (2,3)

    # Distance to nearest bg color
    # dist = min(||pix-bg1||, ||pix-bg2||)
    d1 = np.linalg.norm(rgb - bg_colors[0], axis=2)
    d2 = np.linalg.norm(rgb - bg_colors[1], axis=2)
    d = np.minimum(d1, d2)

    candidate_bg = d <= dist_thresh

    # Keep only candidate background connected to border
    true_bg = _flood_fill_border(candidate_bg)

    # Alpha: background -> 0, foreground -> 255
    alpha = np.where(true_bg, 0, 255).astype(np.uint8)

    out = arr.copy()
    out[:, :, 3] = alpha

    out_img = Image.fromarray(out, mode="RGBA")

    # Optional feather to smooth jaggy edges a bit
    if feather and feather > 0:
        a = out_img.getchannel("A").filter(ImageFilter.GaussianBlur(radius=feather))
        out_img.putalpha(a)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_img.save(out_path)

def main():
    in_dir = Path(".")
    out_dir = Path("out")
    pngs = sorted([p for p in in_dir.iterdir() if p.suffix.lower() == ".png" and p.is_file()])

    if not pngs:
        print("No PNG files found in this folder.")
        return

    for p in pngs:
        out_path = out_dir / f"{p.stem}_cutout.png"
        cutout_transparency(
            p, out_path,
            border=12,      # try 8..20
            q=8,            # 4, 8, or 16
            dist_thresh=38, # try 22..40
            feather=1.8     # set 0 to disable
        )
        print(f"Saved: {out_path}")

if __name__ == "__main__":
    main()
