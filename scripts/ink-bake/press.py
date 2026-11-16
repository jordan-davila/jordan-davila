"""Vermilion plates: pressed seals and stamps, and brush marks drawn as one fast stroke."""

import re

import numpy as np
from fontTools.svgLib.path import parse_path
from PIL import Image, ImageDraw

from glyphs import _Flatten, raster
from inklib import BLACK, VERMILION, blur, dist_to, fbm, half, pull_push, rank01, resize, rng_for, smoothstep, value_noise

DEEP = np.array((0xE4, 0x2F, 0x2D), np.float32)
RED = np.array(VERMILION, np.float32)


def _pressed(shape_mask, rng, patchy=1.0):
    """Seal paste pressed onto paper: uneven contact, pinholes, paste squeezed to the edges; plus a landing order."""
    h, w = shape_mask.shape
    tooth = fbm((h, w), 2.4, rng, 2)
    signed = dist_to(shape_mask < 0.5, 12) - dist_to(shape_mask >= 0.5, 6) + (shape_mask - 0.5)
    signed = blur(signed, 0.6) + 1.3 * tooth + 1.2 * fbm((h, w), 9, rng, 2)
    body = np.clip(signed / 1.2 + 0.5, 0, 1)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    angle = rng.uniform(0, 2 * np.pi)
    tilt = ((xx / w - 0.5) * np.cos(angle) + (yy / h - 0.5) * np.sin(angle)) * 0.9
    pressure = value_noise((h, w), 0.34 * max(h, w), rng) + 0.5 * tilt + 0.12 * fbm((h, w), 26, rng, 2)
    grain = np.clip(tooth * 0.9 + 0.5, 0, 1)
    contact = smoothstep(0.18, 0.62, pressure + 0.3 * (grain - 0.5))
    contact = 1 - patchy * (1 - contact)
    pinholes = smoothstep(0.24, 0.36, value_noise((h, w), 3.2, rng) + 0.35 * contact)
    rim = 1 - smoothstep(0.5, 5.0, np.maximum(signed, 0))
    density = (0.34 + 0.66 * contact) * (0.25 + 0.75 * pinholes) + 0.2 * rim * (0.5 + 0.5 * contact)
    density *= 1 - 0.3 * smoothstep(0.55, 0.9, grain) * (1 - contact)
    alpha = body * np.clip(density, 0, 1)
    shade = np.clip(0.75 * contact + 0.35 * rim - 0.2 * grain, 0, 1)[..., None]
    rgb = RED + (DEEP - RED) * shade
    cy, cx = np.unravel_index(np.argmax(blur(pressure * shape_mask, 20)), pressure.shape)
    far = np.hypot(xx - cx, yy - cy) / np.hypot(w, h)
    landing = 0.55 * far + 0.45 * (1 - contact) + 0.05 * fbm((h, w), 14, rng, 2)
    return rgb, alpha, landing


def _finish(alpha, landing):
    inked = half(alpha) > 0.02
    field = half(landing)
    arrival = np.zeros_like(field)
    arrival[inked] = rank01(field[inked])
    return pull_push(arrival, inked.astype(np.float32))


def stamp(face, text, key, cell=220):
    """Characters inside a brushed rule, pressed a little crooked like a real seal."""
    rng = rng_for(key)
    n = len(text)
    pad, rule, margin = 0.1 * cell, 0.07 * cell, 0.3 * cell
    bw, bh = cell + 2 * pad, n * cell * 0.94 + 2 * pad
    width = int(np.ceil((bw + 2 * margin) / 2) * 2)
    height = int(np.ceil((bh + 2 * margin) / 2) * 2)
    angle = np.radians(rng.uniform(2.0, 5.5) * rng.choice([-1, 1]))
    cos, sin = np.cos(angle), np.sin(angle)
    cx, cy = width / 2, height / 2
    yy, xx = np.mgrid[0:height, 0:width].astype(np.float32)
    lx, ly = (xx - cx) * cos + (yy - cy) * sin, -(xx - cx) * sin + (yy - cy) * cos
    radius = 0.08 * cell
    qx, qy = np.abs(lx) - (bw / 2 - radius), np.abs(ly) - (bh / 2 - radius)
    box = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - radius
    wobble = 2.6 * fbm((height, width), 60, rng, 2)
    thick = rule * (1 + 0.28 * fbm((height, width), 90, rng, 2))
    mask = np.clip((thick / 2 - np.abs(box + rule / 2 + wobble)) + 0.5, 0, 1).astype(np.float32)
    em = 0.9 * cell
    s = em / face.upm
    for i, char in enumerate(text):
        oy = (i - (n - 1) / 2) * cell * 0.94
        mx, my = cx - sin * oy, cy + cos * oy
        ox, om = face.outline(char)[1] / 2, (face.ascent + face.descent) / 2
        matrix = (s * cos, s * sin, s * sin, -s * cos, mx - s * (cos * ox + sin * om), my - s * (sin * ox - cos * om))
        raster(mask, face.outline(char)[0], matrix, 4)
    heavy = np.clip(blur(mask, 1.6) * 1.7 - 0.28, 0, 1)
    rgb, alpha, landing = _pressed(np.maximum(mask, heavy), rng)
    return rgb, alpha, _finish(alpha, landing)


def seal(svg_path, key, width=768, height=448):
    """The JD oval from app/icon.svg, pressed like the stamps."""
    rng = rng_for(key)
    svg = open(svg_path).read()
    vx, vy, vw, vh = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
    pen = _Flatten(None, steps=24)
    parse_path(re.search(r'\sd="([^"]+)"', svg).group(1), pen)
    ss = 4
    scale = (width - 96) / vw
    angle = np.radians(-3.2)
    cos, sin = np.cos(angle), np.sin(angle)
    tile = np.zeros((height * ss, width * ss), bool)
    for contour in pen.contours:
        if len(contour) < 3:
            continue
        pts = np.array(contour)
        px, py = (pts[:, 0] - vx - vw / 2) * scale, (pts[:, 1] - vy - vh / 2) * scale
        qx, qy = px * cos - py * sin + width / 2, px * sin + py * cos + height / 2
        layer = Image.new('L', (width * ss, height * ss), 0)
        ImageDraw.Draw(layer).polygon([(float(a) * ss, float(b) * ss) for a, b in zip(qx, qy)], fill=1)
        tile ^= np.asarray(layer, bool)
    mask = tile.reshape(height, ss, width, ss).mean((1, 3)).astype(np.float32)
    rgb, alpha, landing = _pressed(mask, rng, patchy=0.8)
    return rgb, alpha, _finish(alpha, landing)


def _stroke(size, points, widths, key, dry_from=0.5, tail=0.2, drops=1.0):
    """A single fast brush stroke along a path: bristles that run dry toward the end, with arrival along the stroke."""
    rng = rng_for(key)
    width, height = size
    pts = np.array(points, np.float64) * (width, height)
    seg = np.hypot(*np.diff(pts, axis=0).T)
    along = np.concatenate([[0], np.cumsum(seg)])
    count = int(along[-1] / 0.45)
    t = np.linspace(0, 1, count)
    px, py = np.interp(t * along[-1], along, pts[:, 0]), np.interp(t * along[-1], along, pts[:, 1])
    tx, ty = np.gradient(px), np.gradient(py)
    norm = np.maximum(np.hypot(tx, ty), 1e-6)
    nx, ny = -ty / norm, tx / norm
    wide = np.interp(t, np.linspace(0, 1, len(widths)), widths) * height
    wide *= 1 + 0.12 * np.interp(t, np.linspace(0, 1, 9), rng.normal(0, 1, 9))
    bristles = int(wide.max() / 0.8)
    clumps = max(4, bristles // 5)
    clump_stock = np.interp(np.linspace(0, 1, bristles), np.linspace(0, 1, clumps), rng.uniform(0.25, 1.3, clumps))
    ink = np.zeros((height, width), np.float32)
    when = np.full((height, width), 2.0, np.float32)
    for j in range(bristles):
        offset = (j + rng.uniform(-0.3, 0.3)) / (bristles - 1) * 2 - 1
        edge = abs(offset)
        stock = (0.75 * clump_stock[j] + 0.25 * rng.uniform(0.3, 1.3)) * (1 - 0.4 * edge**2)
        runs_out = dry_from + (1 - dry_from) * stock * rng.uniform(0.8, 1.1)
        flicker = np.interp(t, np.linspace(0, 1, 90), rng.random(90))
        skip = np.interp(t, np.linspace(0, 1, 16), rng.random(16))
        value = np.where(t < runs_out, 1.0, np.clip(1.25 - (t - runs_out) / tail - flicker * 1.2, 0, 1))
        value = value * (1 - 0.9 * smoothstep(0.8 + 0.12 * stock, 0.96, skip) * smoothstep(0.12, 0.3, t))
        value = value * smoothstep(0.0, 0.015, t + 0.004 * (1 - edge))
        for shift in (-0.25, 0.25):
            x = px + nx * (offset * wide / 2 + shift)
            y = py + ny * (offset * wide / 2 + shift)
            ix, iy = np.rint(x).astype(np.intp), np.rint(y).astype(np.intp)
            ok = (ix >= 0) & (ix < width) & (iy >= 0) & (iy < height) & (value > 0.02)
            np.maximum.at(ink, (iy[ok], ix[ok]), value[ok].astype(np.float32))
            np.minimum.at(when, (iy[ok], ix[ok]), t[ok].astype(np.float32))
    for _ in range(int(rng.integers(2, 5))):
        far = rng.uniform(0.02, 0.09) * width
        r = rng.uniform(1.2, 3.6) * height / 256 * drops
        cx, cy = px[-1] + tx[-1] / norm[-1] * far + rng.normal(0, 0.012) * width, py[-1] + ty[-1] / norm[-1] * far + rng.normal(0, 0.03) * height
        yy, xx = np.mgrid[0:height, 0:width]
        drop = np.clip(r - np.hypot(xx - cx, yy - cy) + 0.5, 0, 1).astype(np.float32)
        when = np.where(drop > ink, 1.0, when)
        ink = np.maximum(ink, drop * 0.9)
    tooth = fbm((height, width), 2.4, rng, 2)
    spread = blur(ink, 0.6)
    alpha = np.clip(spread * 1.12 + 0.12 * tooth * (spread > 0.05) * (spread < 0.9), 0, 1)
    wet = smoothstep(0.3, 0.0, np.where(when > 1.5, 1.0, when))
    pool = blur(ink * (when < 0.1), 3.0)
    alpha = np.clip(alpha * (0.95 + 0.05 * wet + 0.04 * fbm((height, width), 30, rng, 2)) + 0.3 * pool * (1 - alpha), 0, 1)
    alpha = np.where(alpha < 0.015, 0, alpha)
    shade = np.clip(0.25 + 0.6 * spread * wet - 0.2 * tooth, 0, 1)[..., None]
    rgb = RED + (DEEP - RED) * shade
    inked = half(alpha) > 0.02
    seen = half((when < 1.5).astype(np.float32))
    timing = half(np.where(when < 1.5, when, 0)) / np.maximum(seen, 1e-4)
    arrival = pull_push(timing, (seen > 0.2).astype(np.float32))
    arrival = np.clip(arrival + 0.03 * smoothstep(0.6, 0.1, half(alpha)), 0, 1)
    lo, hi = arrival[inked].min(), arrival[inked].max()
    return rgb, alpha, np.clip((arrival - lo) / max(hi - lo, 1e-6), 0, 1)


def circle(key, size, turn=1.07, start=-2.3, squash=1.0, weight=0.085):
    """A brushed ring drawn clockwise in one go, overlapping where it closes."""
    rng = rng_for(key + '/path')
    theta = start + np.linspace(0, turn * 2 * np.pi, 220)
    k = np.linspace(0, 1, 220)
    radius = 1 + 0.035 * np.sin(theta * 2 + rng.uniform(0, 6)) + 0.02 * np.sin(theta * 3 + rng.uniform(0, 6)) + rng.uniform(-0.07, 0.07) * (k - 0.5)
    aspect = size[0] / size[1]
    rx, ry = 0.5 - 0.62 * weight / aspect - 0.03, (0.5 - 0.62 * weight - 0.05) * squash
    points = np.stack([0.5 + rx * radius * np.cos(theta), 0.5 + ry * radius * np.sin(theta)], 1)
    widths = weight * np.array([0.7, 1.0, 1.02, 0.92, 0.85, 0.8, 0.76, 0.7, 0.6, 0.46, 0.26])
    return _stroke(size, points, widths, key, dry_from=0.34, tail=0.34)


def enso(key, size=(1024, 1024), gap=0.27, weight=0.078):
    """The preloader's ensō in black ink: one clockwise stroke from the left and back, open by `gap` radians each side of nine o'clock, dry at the end."""
    rng = rng_for(key + '/path')
    theta = np.pi + gap + np.linspace(0, 2 * np.pi - 2 * gap, 260)
    k = np.linspace(0, 1, 260)
    radius = 1 + 0.022 * np.sin(theta * 2 + rng.uniform(0, 6)) + 0.014 * np.sin(theta * 3 + rng.uniform(0, 6)) + 0.05 * (0.5 - k) + 0.03 * smoothstep(0.1, 0.0, k)
    reach = 0.5 - 0.62 * weight - 0.045
    points = np.stack([0.5 + reach * radius * np.cos(theta), 0.5 + reach * 0.985 * radius * np.sin(theta)], 1)
    widths = weight * np.array([0.62, 1.0, 1.06, 1.0, 0.95, 0.92, 0.9, 0.86, 0.8, 0.7, 0.56, 0.38, 0.2])
    _, alpha, arrival = _stroke(size, points, widths, key, dry_from=0.27, tail=0.5, drops=0.3)
    # Black ink thins as the brush empties: full at the press, a warm grey where the bristles split.
    late = resize(arrival, (size[0], size[1]))
    alpha = np.clip(alpha * (1 - 0.3 * smoothstep(0.45, 1.0, late)) * (0.94 + 0.06 * fbm((size[1], size[0]), 60, rng, 2)), 0, 1)
    return BLACK, np.where(alpha < 0.015, 0, alpha).astype(np.float32), arrival


def tick(key, size=(512, 512), lean=0.0):
    """A check mark: a short push down, then a long flick up to the right."""
    rng = rng_for(key + '/path')
    a = np.array((0.16 + rng.uniform(-0.03, 0.03), 0.5 + rng.uniform(-0.05, 0.05)))
    b = np.array((0.36 + rng.uniform(-0.03, 0.03), 0.78 + rng.uniform(-0.04, 0.03)))
    c = np.array((0.84 + rng.uniform(-0.04, 0.03), 0.17 + lean + rng.uniform(-0.04, 0.04)))
    bow = np.array((0.02, 0.05)) * rng.uniform(0.3, 1.4)
    down = [a + (b - a) * k for k in np.linspace(0, 1.04, 14)]
    up = [b + (c - b) * k + bow * np.sin(np.pi * k) for k in np.linspace(-0.03, 1, 40)]
    first = _stroke(size, down, np.array([0.05, 0.08, 0.095, 0.1, 0.1, 0.09]), key + '/down', dry_from=0.9, tail=0.5)
    second = _stroke(size, up, np.array([0.1, 0.094, 0.08, 0.066, 0.054, 0.044, 0.034, 0.024, 0.012]), key + '/up', dry_from=0.3, tail=0.36)
    split = 0.3
    lead = first[1] >= second[1]
    rgb = np.where(lead[..., None], first[0], second[0])
    alpha = np.maximum(first[1], second[1])
    lead_h = half(first[1]) >= half(second[1])
    return rgb, alpha, np.where(lead_h, first[2] * split, split + second[2] * (1 - split))


def underline(key, size=(1024, 160)):
    """One stroke left to right under a word, pressed at the start and dry at the end."""
    rng = rng_for(key + '/path')
    k = np.linspace(0, 1, 80)
    y = 0.52 + rng.uniform(-0.08, 0.08) * (k - 0.5) + 0.07 * np.sin(k * rng.uniform(2.5, 5) + rng.uniform(0, 6)) * rng.uniform(0.4, 1)
    points = np.stack([0.05 + 0.87 * k, y], 1)
    widths = np.array([0.2, 0.3, 0.3, 0.27, 0.25, 0.24, 0.22, 0.19, 0.14, 0.07])
    return _stroke(size, points, widths, key, dry_from=0.3, tail=0.36)
