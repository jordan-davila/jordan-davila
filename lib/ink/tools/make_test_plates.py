#!/usr/bin/env python3
"""Test plates for the ink lab, written to public/ink/_test/ with their own manifest.

Run from the app folder: python3 lib/ink/tools/make_test_plates.py
The ids match the real plates in public/ink/plates.json, so the lab only swaps manifests.
"""
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

APP = Path(__file__).resolve().parents[3]
ROOT = APP.parents[1]
OUT = APP / 'public/ink/_test'
ART = ROOT / 'archive/catalog/version-24/art'
FONT = APP.parent / '_fonts-src/brush/YujiBoku-Regular.ttf'
INK = (14, 14, 15)
RED = (247, 60, 60)
rng = np.random.default_rng(26)


def noise(w, h, cell, octaves=4):
    """Smooth layered noise in 0..1."""
    out = np.zeros((h, w), np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        c = max(2, int(cell / 2 ** o))
        grid = rng.random((h // c + 4, w // c + 4)).astype(np.float32)
        big = Image.fromarray(grid).resize((grid.shape[1] * c, grid.shape[0] * c), Image.BICUBIC)
        out += amp * np.asarray(big)[c:c + h, c:c + w]
        total += amp
        amp *= 0.5
    return np.clip(out / total, 0, 1)


def blur(a, radius):
    grey = Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8), 'L')
    return np.asarray(grey.filter(ImageFilter.GaussianBlur(radius)), np.float32) / 255


def rank(a, mask=None):
    """Equalise to 0..1 so the progress is spent evenly over the inked area."""
    flat = a[mask] if mask is not None else a.ravel()
    xs = np.sort(flat)[:: max(1, flat.size // 4096)]
    return np.interp(a, xs, np.linspace(0, 1, xs.size)).astype(np.float32)


def grid(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return x / (w - 1), y / (h - 1)


manifest = {}


def save(plate, kind, alpha, colour, arrival):
    h, w = arrival.shape
    entry = {'kind': kind, 'arrival': f'/ink/_test/{plate}-arrival.png', 'w': w, 'h': h}
    if alpha is not None:
        rgba = np.zeros((h, w, 4), np.uint8)
        rgba[..., :3] = colour
        rgba[..., 3] = np.clip(alpha * 255 + 0.5, 0, 255)
        Image.fromarray(rgba, 'RGBA').save(OUT / f'{plate}.webp', quality=90, method=6, exact=True)
        entry['ink'] = f'/ink/_test/{plate}.webp'
    grey = Image.fromarray(np.clip(arrival * 255 + 0.5, 0, 255).astype(np.uint8), 'L')
    grey.resize((w // 2, h // 2), Image.LANCZOS).save(OUT / f'{plate}-arrival.png', optimize=True)
    manifest[plate] = entry
    print(plate, kind, w, h)


def title_koi():
    source = (APP / 'content/japanese.ts').read_text('utf8')
    glyph = re.search(r"koi:\s*'([^']+)'", source).group(1)
    size = 768
    img = Image.new('L', (size, size), 0)
    font = ImageFont.truetype(str(FONT), 640)
    box = font.getbbox(glyph)
    ImageDraw.Draw(img).text(((size - box[2] - box[0]) / 2, (size - box[3] - box[1]) / 2), glyph, font=font, fill=255)
    shape = np.asarray(img, np.float32) / 255
    x, y = grid(size, size)
    streaks = noise(size, size, 8, 2) * 0.5 + np.asarray(Image.fromarray(rng.random((size // 3, 12)).astype(np.float32)).resize((size, size), Image.BICUBIC)) * 0.5
    alpha = shape * (0.8 + 0.2 * noise(size, size, 90)) * (1 - 0.35 * np.clip((streaks - 0.62) * 5, 0, 1) * np.clip(y * 1.4 - 0.3, 0, 1))
    arrival = rank(0.6 * y + 0.22 * x + 0.18 * noise(size, size, 120), shape > 0.2)
    save('title-koi', 'kanji', alpha, INK, arrival)


def paint_stones():
    grey = np.asarray(Image.open(ART / 'stones.png').convert('L'), np.float32) / 255
    alpha = np.clip((0.93 - grey) / 0.86, 0, 1)
    alpha[alpha < 0.03] = 0
    h, w = alpha.shape
    x, y = grid(w, h)
    arrival = rank(0.5 * (1 - y) + 0.25 * blur(alpha, 28) + 0.25 * noise(w, h, 180), alpha > 0.02)
    save('paint-stones', 'painting', alpha, INK, arrival)


def ground_night():
    grey = np.asarray(Image.open(ART / 'night-edge.png').convert('L'), np.float32) / 255
    left = np.clip((0.93 - grey) / 0.86, 0, 1)
    left[left < 0.03] = 0
    alpha = np.concatenate([left, left[:, ::-1]], axis=1)
    h, w = alpha.shape
    x, y = grid(w, h)
    flow = x + 0.2 * (noise(w, h, 260) - 0.5) + 0.05 * (noise(w, h, 40) - 0.5)
    for sx, sy, radius in [(0.3, 0.3, 0.12), (0.42, 0.72, 0.1), (0.62, 0.4, 0.14), (0.8, 0.7, 0.1)]:
        d = np.hypot((x - sx) * w / h, y - sy)
        flow = np.minimum(flow, sx - 0.09 + d / radius * 0.1)
    save('ground-night', 'ground', alpha, INK, rank(flow, alpha > 0.05))


def bleed(plate, seeds):
    w, h = 1024, 640
    x, y = grid(w, h)
    wx = x + 0.1 * (noise(w, h, 150) - 0.5)
    wy = y + 0.1 * (noise(w, h, 150) - 0.5)
    field = np.full((h, w), 9.0, np.float32)
    for sx, sy, speed, late in seeds:
        field = np.minimum(field, np.hypot((wx - sx) * w / h, wy - sy) / speed + late)
    fibres = np.asarray(Image.fromarray(rng.random((h // 2, w // 40)).astype(np.float32)).resize((w, h), Image.BICUBIC))
    save(plate, 'bleed', None, INK, rank(field + 0.1 * (noise(w, h, 60) - 0.5) + 0.02 * (fibres - 0.5)))


def splatter():
    size, scale = 1024, 2
    img = Image.new('L', (size * scale, size * scale), 0)
    draw = ImageDraw.Draw(img)
    cx, cy = 0.44 * size, 0.5 * size
    for _ in range(340):
        angle = rng.random() * np.pi * 2
        dist = rng.exponential(0.16) * size
        r = min(46, 1.2 + rng.pareto(1.5) * 2.4) * (1 - min(0.8, dist / size))
        px, py = cx + np.cos(angle) * dist, cy + np.sin(angle) * dist * 0.8
        stretch = 1 + rng.random() * 1.6 * min(1, dist / (0.3 * size))
        for k in range(int(6 * stretch)):
            f = k / max(1, int(6 * stretch) - 1) - 0.5
            qx, qy, rr = px + np.cos(angle) * f * r * stretch, py + np.sin(angle) * f * r * stretch * 0.8, r * (1 - 0.5 * abs(f))
            draw.ellipse([(qx - rr) * scale, (qy - rr) * scale, (qx + rr) * scale, (qy + rr) * scale], fill=255)
    shape = np.asarray(img.resize((size, size), Image.LANCZOS), np.float32) / 255
    alpha = np.clip(blur(shape, 0.7) * (0.72 + 0.28 * noise(size, size, 50)), 0, 1)
    x, y = grid(size, size)
    arrival = rank(np.hypot(x - 0.44, y - 0.5) + 0.12 * (noise(size, size, 90) - 0.5), alpha > 0.05)
    save('tex-splatter-a', 'texture', alpha, INK, arrival)


def stamp_seal():
    size, scale = 512, 2
    img = Image.new('L', (size * scale, size * scale), 0)
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([44 * scale, 44 * scale, (size - 44) * scale, (size - 44) * scale], radius=56 * scale, outline=255, width=22 * scale)
    draw.ellipse([150 * scale, 120 * scale, (size - 150) * scale, (size - 120) * scale], fill=255)
    shape = blur(np.asarray(img.resize((size, size), Image.LANCZOS), np.float32) / 255, 0.8)
    press = noise(size, size, 70)
    alpha = np.clip(shape * (0.35 + 0.65 * np.clip((press - 0.3) * 4, 0, 1)) * (0.85 + 0.15 * noise(size, size, 6, 2)), 0, 1)
    save('stamp-seal', 'stamp', alpha, RED, rank(1 - press + 0.2 * noise(size, size, 20), shape > 0.2))


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    title_koi()
    paint_stones()
    ground_night()
    bleed('bleed-1', [(0.3, 0.42, 1.0, 0.0), (1.05, 0.2, 0.8, 0.12), (1.3, 0.78, 0.7, 0.2)])
    bleed('bleed-2', [(0.8, 0.5, 1.0, 0.0), (0.25, 0.25, 0.7, 0.15), (1.2, 0.85, 0.8, 0.1), (1.45, 0.2, 0.6, 0.25)])
    splatter()
    stamp_seal()
    (OUT / 'plates.json').write_text(json.dumps(manifest, indent=2) + '\n')
