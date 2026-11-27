"""Render Android widget picker preview PNGs to match current Glance layouts."""

from __future__ import annotations

import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'assets', 'images', 'widgets')
GRADIENT_PATH = os.path.join(OUT_DIR, 'widget_card_gradient.png')

# Colors from current Android widget sources
BG = (0x21, 0x17, 0x25, 255)
PINK_BOX = (0xFF, 0xB0, 0xC4, 255)
DIVIDER = (0xD4, 0xC0, 0xCA, 255)
MUTED = (0xD9, 0xC4, 0xCF, 255)
WHITE = (255, 255, 255, 255)
ACCENT = (0xFF, 0x8F, 0xBF, 255)
ICON_INK = (0x6B, 0x1F, 0x3A, 255)
AVATAR = (0x4A, 0x2A, 0x3A, 255)
PILL = (0x3A, 0x24, 0x30, 255)
PILL_LABEL = (0xC9, 0xA8, 0xB8, 255)
GLOW = (0xF6, 0x5A, 0xAB)


def font(size: int, bold: bool = False, emoji: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
  windir = os.environ.get('WINDIR', r'C:\Windows')
  candidates = []
  if emoji:
    candidates += [
      os.path.join(windir, 'Fonts', 'seguiemj.ttf'),
      os.path.join(windir, 'Fonts', 'Seguiemj.ttf'),
      os.path.join(windir, 'Fonts', 'NotoColorEmoji.ttf'),
    ]
  if bold:
    candidates += [
      os.path.join(windir, 'Fonts', 'segoeuib.ttf'),
      os.path.join(windir, 'Fonts', 'arialbd.ttf'),
    ]
  candidates += [
    os.path.join(windir, 'Fonts', 'segoeui.ttf'),
    os.path.join(windir, 'Fonts', 'arial.ttf'),
  ]
  for path in candidates:
    if os.path.exists(path):
      return ImageFont.truetype(path, size)
  return ImageFont.load_default()


def round_rect(draw: ImageDraw.ImageDraw, box, radius: int, fill) -> None:
  draw.rounded_rectangle(box, radius=radius, fill=fill)


def load_gradient(size: tuple[int, int], radius: int) -> Image.Image:
  if os.path.exists(GRADIENT_PATH):
    g = Image.open(GRADIENT_PATH).convert('RGBA').resize(size, Image.Resampling.LANCZOS)
  else:
    g = Image.new('RGBA', size, BG)

  mask = Image.new('L', size, 0)
  ImageDraw.Draw(mask).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
  out = Image.new('RGBA', size, (0, 0, 0, 0))
  out.paste(g, (0, 0))
  out.putalpha(mask)
  return out


def center_text(draw, xy, text, fnt, fill):
  x, y, w, h = *xy[:2], xy[2] - xy[0], xy[3] - xy[1]
  bbox = draw.textbbox((0, 0), text, font=fnt)
  tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
  draw.text((x + (w - tw) / 2, y + (h - th) / 2 - 1), text, font=fnt, fill=fill)


def make_mood() -> Image.Image:
  w, h, r = 690, 148, 40
  img = load_gradient((w, h), r)
  d = ImageDraw.Draw(img)
  pad = 20

  # emoji box
  box = [pad, (h - 80) // 2, pad + 80, (h - 80) // 2 + 80]
  round_rect(d, box, 24, PINK_BOX)
  center_text(d, box, '😊', font(36, emoji=True), ICON_INK)

  x = box[2] + 20
  d.rectangle([x, h // 2 - 28, x + 2, h // 2 + 28], fill=DIVIDER)
  x += 20

  d.text((x, h // 2 - 34), "Aeni's Mood", font=font(22), fill=MUTED)
  d.text((x, h // 2 - 4), 'Happy', font=font(32, bold=True), fill=WHITE)

  title_w = d.textbbox((0, 0), 'Happy', font=font(32, bold=True))[2]
  x = x + max(title_w, 140) + 20
  d.rectangle([x, h // 2 - 28, x + 2, h // 2 + 28], fill=DIVIDER)
  x += 20

  spark = font(24, emoji=True)
  body = font(24)
  d.text((x, h // 2 - 16), '✨', font=spark, fill=ACCENT)
  sw = d.textbbox((0, 0), '✨', font=spark)[2]
  d.text((x + sw + 8, h // 2 - 14), 'Feeling really good today! ♡', font=body, fill=WHITE)
  return img


def make_note() -> Image.Image:
  w, h, r = 690, 148, 40
  img = load_gradient((w, h), r)
  d = ImageDraw.Draw(img)
  pad = 20

  box = [pad, (h - 80) // 2, pad + 80, (h - 80) // 2 + 80]
  round_rect(d, box, 24, PINK_BOX)
  center_text(d, box, '✉', font(32, emoji=True), ICON_INK)

  x = box[2] + 20
  d.rectangle([x, h // 2 - 28, x + 2, h // 2 + 28], fill=DIVIDER)
  x += 20

  d.text((x, h // 2 - 34), "Today's Note", font=font(22), fill=MUTED)
  d.text((x, h // 2 - 4), "Can't wait to see you ♡", font=font(30, bold=True), fill=WHITE)

  heart = font(40)
  hb = d.textbbox((0, 0), '♡', font=heart)
  d.text((w - pad - (hb[2] - hb[0]), h // 2 - 22), '♡', font=heart, fill=ACCENT)
  return img


def make_days() -> Image.Image:
  w, h, r = 720, 240, 44
  img = load_gradient((w, h), r)
  d = ImageDraw.Draw(img)
  pad = 28
  col_w = (w - pad * 2 - 2) // 2

  # left column
  icon = 48
  ib = [pad, pad + 8, pad + icon, pad + 8 + icon]
  round_rect(d, ib, 14, PINK_BOX)
  center_text(d, ib, '♡', font(26, bold=True), ICON_INK)
  d.text((ib[2] + 14, pad + 16), 'Days Together', font=font(28, bold=True), fill=WHITE)
  d.text((pad, pad + 70), '1912', font=font(78, bold=True), fill=WHITE)

  # divider
  dx = pad + col_w
  d.rectangle([dx, h // 2 - 68, dx + 2, h // 2 + 68], fill=DIVIDER)

  # right column
  rx = dx + 2 + 28
  circle = 64
  cy = pad + 10
  left_c = [rx, cy, rx + circle, cy + circle]
  right_c = [rx + circle + 48, cy, rx + circle + 48 + circle, cy + circle]
  d.ellipse(left_c, fill=AVATAR)
  d.ellipse(right_c, fill=AVATAR)
  center_text(d, left_c, 'Y', font(26, bold=True), WHITE)
  center_text(d, right_c, 'P', font(26, bold=True), WHITE)
  mid_x = (left_c[2] + right_c[0]) / 2
  d.text((mid_x - 10, cy + 16), '♡', font=font(22), fill=ACCENT)

  pill = [rx, cy + circle + 18, rx + circle * 2 + 48, h - pad]
  round_rect(d, pill, 28, PILL)
  center_text(
    d,
    [pill[0], pill[1] + 8, pill[2], pill[1] + 36],
    'Anniversary',
    font(20),
    PILL_LABEL,
  )
  center_text(
    d,
    [pill[0], pill[1] + 34, pill[2], pill[3] - 8],
    'Sep 1, 2027',
    font(26, bold=True),
    WHITE,
  )
  return img


def main() -> None:
  os.makedirs(OUT_DIR, exist_ok=True)
  # Ensure gradient exists first
  from make_widget_card_gradient import main as make_gradient

  make_gradient()

  outputs = {
    'mood_today_widget_preview.png': make_mood(),
    'love_note_widget_preview.png': make_note(),
    'days_together_widget_preview.png': make_days(),
  }
  for name, img in outputs.items():
    path = os.path.join(OUT_DIR, name)
    img.save(path, 'PNG', optimize=True)
    print(f'saved {path} ({img.size[0]}x{img.size[1]}, {os.path.getsize(path)} bytes)')


if __name__ == '__main__':
  main()
