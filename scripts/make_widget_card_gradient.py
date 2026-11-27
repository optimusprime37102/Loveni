"""Generate the premium dark-plum glowing gradient used by Android home widgets.

Rectangular (no baked corner mask) so Jetpack Compose cornerRadius clipping
keeps the rim glow and wave aligned across different widget aspect ratios.
"""

from __future__ import annotations

import math
import os

from PIL import Image, ImageDraw, ImageFilter

OUT_PATH = os.path.join(
    os.path.dirname(__file__),
    '..',
    'assets',
    'images',
    'widgets',
    'widget_card_gradient.png',
)

W, H = 1200, 600

C_START = (0x39, 0x25, 0x3D)  # #39253D
C_END = (0x21, 0x17, 0x25)  # #211725
GLOW = (0xF6, 0x5A, 0xAB)  # #F65AAB


def lerp(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


def main() -> None:
    img = Image.new('RGB', (W, H))
    px = img.load()

    for y in range(H):
        for x in range(W):
            t = (x / (W - 1)) * 0.55 + (y / (H - 1)) * 0.45
            r = lerp(C_START[0], C_END[0], t)
            g = lerp(C_START[1], C_END[1], t)
            b = lerp(C_START[2], C_END[2], t)

            # Soft top-left plum lift
            d_tl = math.hypot(x / W, y / H)
            lift = max(0.0, 1.0 - d_tl / 0.78) ** 2
            r = min(255, int(r + 20 * lift))
            g = min(255, int(g + 9 * lift))
            b = min(255, int(b + 16 * lift))

            # Subtle bottom-right pink/purple glow
            dx = (x - W * 0.94) / (W * 0.58)
            dy = (y - H * 0.90) / (H * 0.72)
            glow_amt = math.exp(-(dx * dx + dy * dy) * 2.0) * 0.24
            r = min(255, int(r + GLOW[0] * glow_amt * 0.32))
            g = min(255, int(g + GLOW[1] * glow_amt * 0.16))
            b = min(255, int(b + GLOW[2] * glow_amt * 0.26))

            # Soft luminous rim (reads as thin border after rounded clip)
            nx = min(x, W - 1 - x) / W
            ny = min(y, H - 1 - y) / H
            edge = max(0.0, 1.0 - min(nx, ny) / 0.038) ** 1.55
            rim = edge * 0.22
            r = min(255, int(r + GLOW[0] * rim * 0.40))
            g = min(255, int(g + GLOW[1] * rim * 0.16))
            b = min(255, int(b + GLOW[2] * rim * 0.30))

            # Slightly brighter top/right rim accent
            top = max(0.0, 1.0 - (y / H) / 0.05) ** 1.8 * 0.10
            right = max(0.0, 1.0 - ((W - 1 - x) / W) / 0.05) ** 1.8 * 0.10
            accent = top + right
            r = min(255, int(r + GLOW[0] * accent * 0.25))
            g = min(255, int(g + GLOW[1] * accent * 0.10))
            b = min(255, int(b + GLOW[2] * accent * 0.18))

            px[x, y] = (r, g, b)

    rgba = img.convert('RGBA')

    # Thin luminous border — soft so rounded Compose clips still read as a rim
    border = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border)
    inset = 6
    bd.rectangle(
        [inset, inset, W - 1 - inset, H - 1 - inset],
        outline=(GLOW[0], GLOW[1], GLOW[2], 58),
        width=2,
    )
    bd.rectangle(
        [inset + 2, inset + 2, W - 3 - inset, H - 3 - inset],
        outline=(255, 190, 220, 28),
        width=1,
    )
    border = border.filter(ImageFilter.GaussianBlur(1.4))
    rgba = Image.alpha_composite(rgba, border)

    # Minimal curved pink wave at bottom-right
    wave = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wave)
    cx, cy = W * 0.94, H * 0.91
    radius = min(W, H) * 0.26
    for alpha, width_, expand in ((28, 12, 22), (52, 5, 8), (72, 2, 0)):
        box = [
            cx - radius - expand,
            cy - radius - expand,
            cx + radius * 0.32 + expand,
            cy + radius * 0.32 + expand,
        ]
        wd.arc(box, start=205, end=335, fill=(GLOW[0], GLOW[1], GLOW[2], alpha), width=width_)

    wd.arc(
        [cx - radius * 0.70, cy - radius * 0.70, cx + radius * 0.16, cy + radius * 0.16],
        start=220,
        end=318,
        fill=(GLOW[0], GLOW[1], GLOW[2], 42),
        width=2,
    )
    wave = wave.filter(ImageFilter.GaussianBlur(2.2))
    rgba = Image.alpha_composite(rgba, wave)

    out = os.path.abspath(OUT_PATH)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    rgba.save(out, 'PNG', optimize=True)
    print(f'saved {out} ({os.path.getsize(out)} bytes, {rgba.size[0]}x{rgba.size[1]})')


if __name__ == '__main__':
    main()
