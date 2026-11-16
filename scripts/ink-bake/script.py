"""Inscriptions: columns of small characters written with a wetter, greyer brush, read top to bottom, right to left."""

import numpy as np

from glyphs import HANGING, is_latin, raster, sideways, upright
from inklib import blur, fbm, half, pull_push, rng_for, smoothstep, value_noise

CELL = 96
PITCH = 134
PAD = 16
DARK = np.array((0x2B, 0x2B, 0x2D), np.float32)
PALE = np.array((0x5A, 0x5A, 0x5D), np.float32)


def layout(face, text, rows):
    """Place every character: returns items (char, column, y, advance, sideways) in reading order and the column count."""
    em_latin = 0.84 * CELL
    scale = em_latin / face.upm
    cap = rows * CELL
    items, col, y, i = [], 0, 0.0, 0
    previous_latin = False
    while i < len(text):
        char = text[i]
        if char == ' ':
            if y > 0:
                y += face.outline(' ', False)[1] * scale if ord(' ') in face.cmap else 0.3 * em_latin
            i += 1
            continue
        if is_latin(char):
            j = i
            while j < len(text) and is_latin(text[j]):
                j += 1
            widths = [face.outline(c, False)[1] * scale for c in text[i:j]]
            if not previous_latin and y > 0:
                y += 0.14 * CELL
            if y + sum(widths) > cap and y > 0:
                col, y = col + 1, 0.0
            for c, width in zip(text[i:j], widths):
                items.append((c, col, y, width, True))
                y += width
            previous_latin = True
            i = j
            continue
        if previous_latin:
            y += 0.14 * CELL
        hang = ord(char) in HANGING and y + CELL <= cap + CELL + 0.5
        if y + CELL > cap + 0.5 and not hang:
            col, y = col + 1, 0.0
        items.append((char, col, y, float(CELL), False))
        y += CELL
        previous_latin = False
        i += 1
    return items, col + 1


def inscription(face, text, key, rows=None):
    """One inscription plate: colour, alpha and arrival at half size."""
    rng = rng_for(key)
    rows = rows or sum(1 for _ in text)
    items, cols = layout(face, text, rows)
    width = cols * PITCH
    height = int(np.ceil((max(y + adv for _, _, y, adv, _ in items) + 2 * PAD) / 2) * 2)
    mask = np.zeros((height, width), np.float32)
    tone = np.zeros((height, width), np.float32)
    order = np.zeros((height // 2, width // 2), np.float32)
    seen = np.zeros((height // 2, width // 2), np.float32)
    load, drift = 1.0, 0.0
    count = len(items)
    hy, hx = np.mgrid[0 : height // 2, 0 : width // 2].astype(np.float32)
    for n, (char, col, y, adv, turned) in enumerate(items):
        cx = width - PITCH / 2 - col * PITCH
        if y == 0:
            drift = rng.normal(0, 1.2)
        drift = float(np.clip(drift + rng.normal(0, 0.9), -3.5, 3.5))
        if turned:
            em = 0.84 * CELL
            matrix = sideways(face, cx - 0.33 * em + drift, PAD + y, em)
            contours = face.outline(char, False)[0]
            load -= 0.03
        else:
            em = 0.9 * CELL
            matrix = upright(face, char, cx + drift + rng.normal(0, 0.02) * CELL, PAD + y + (CELL - em) / 2, em, 1 + rng.normal(0, 0.045), rng.normal(0, 0.026))
            contours = face.outline(char)[0]
            load -= rng.uniform(0.05, 0.11)
        if load < rng.uniform(0.2, 0.42):
            load = 1.0
        hit = raster(mask, contours, matrix, 4)
        if hit is None:
            continue
        y0, y1, x0, x1, cover = hit
        np.maximum(tone[y0:y1, x0:x1], (1 - load) * (cover > 0.02), out=tone[y0:y1, x0:x1])
        ys, ye, xs, xe = y0 // 2, (y1 + 1) // 2, x0 // 2, (x1 + 1) // 2
        local = 0.78 * (hy[ys:ye, xs:xe] - ys) / max(ye - ys, 1) + 0.22 * (hx[ys:ye, xs:xe] - xs) / max(xe - xs, 1)
        fresh = seen[ys:ye, xs:xe] == 0
        order[ys:ye, xs:xe] = np.where(fresh, (n + 1.3 * local) / (count + 0.3), order[ys:ye, xs:xe])
        seen[ys:ye, xs:xe] = 1

    tooth = fbm((height, width), 2.2, rng, 2)
    tooth_u = np.clip(tooth * 0.9 + 0.5, 0, 1)
    soft = blur(mask, 0.55)
    body = smoothstep(0.36, 0.78, soft + 0.16 * tooth)
    written = (mask > 0.02).astype(np.float32)
    tone = np.clip(blur(tone * written, 4) / np.maximum(blur(written, 4), 1e-3), 0, 1) ** 1.1
    cloud = fbm((height, width), 22, rng, 2)
    pooled = smoothstep(0.35, 0.9, blur(body, 2.6))
    density = 0.93 - 0.24 * tone + 0.07 * cloud + 0.08 * pooled
    thirsty = smoothstep(0.55, 1.0, tone) * smoothstep(0.5, 0.82, tooth_u)
    alpha = body * np.clip(density, 0.5, 1.0) * (1 - 0.4 * thirsty)
    wet = value_noise((height, width), 30, rng)
    halo = blur(body, 1.5) * (0.16 + 0.2 * wet) * (1 - 0.6 * tone)
    alpha = np.clip(alpha + (1 - body) * halo, 0, 1)
    alpha = np.where(alpha < 0.012, 0, alpha)

    shade = np.clip(tone * 1.15 + 0.1 * cloud, 0, 1)[..., None]
    rgb = DARK + (PALE - DARK) * shade

    inked = half(alpha) > 0.03
    wander = fbm(order.shape, 9, rng, 2) * 0.35 / count
    arrival = pull_push(order + wander, (seen > 0).astype(np.float32) * inked)
    arrival = arrival + (0.5 / count) * smoothstep(0.5, 0.1, half(body)) * inked
    first, last = arrival[inked].min(), arrival[inked].max()
    return rgb, alpha, np.clip((arrival - first) / max(last - first, 1e-6), 0, 1)
