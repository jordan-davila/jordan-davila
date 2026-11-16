"""Giant characters: a glyph mask becomes brushed sumi with dry streaks, a wet edge, stray drops and a written arrival."""

import numpy as np
from PIL import Image, ImageFilter

from glyphs import raster, upright
from inklib import (
    blur,
    components,
    dist_to,
    fbm,
    geodesic,
    half,
    pull_push,
    rank01,
    resize,
    rng_for,
    sample,
    smoothstep,
    value_noise,
)

BODY_END = 0.82
BLEED_FROM, BLEED_TO = 0.80, 0.95
STRAY_FROM = 0.93


def _direction(mask, u):
    g = blur(mask, 2.5 * u)
    gy, gx = np.gradient(g)
    jxx, jyy, jxy = blur(gx * gx, 10 * u), blur(gy * gy, 10 * u), blur(gx * gy, 10 * u)
    theta = 0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2
    dx, dy = np.cos(theta).astype(np.float32), np.sin(theta).astype(np.float32)
    flip = (dy < -0.3) | ((np.abs(dy) <= 0.3) & (dx < 0))
    straight = np.sqrt((jxx - jyy) ** 2 + 4 * jxy * jxy) / np.maximum(jxx + jyy, 1e-9)
    return np.where(flip, -dx, dx), np.where(flip, -dy, dy), straight


def _trace(solid, loose, dx, dy, noise, u, size):
    """Follow the stroke both ways from every ink pixel: distance to its end, to its start, and noise smeared along it."""
    ys, xs = np.nonzero(solid)
    step = 3.0 * u
    reach = {1: int(0.26 * size / step), -1: int(0.5 * size / step)}
    lic_steps = int(0.085 * size / step)
    runs = {}
    acc = sample(noise, xs, ys).astype(np.float32)
    cnt = np.ones(xs.size, np.float32)
    for sign in (1, -1):
        px, py = xs.astype(np.float32), ys.astype(np.float32)
        vx, vy = sign * dx[ys, xs], sign * dy[ys, xs]
        alive = np.ones(xs.size, bool)
        run = np.zeros(xs.size, np.float32)
        for k in range(reach[sign]):
            px += vx * step
            py += vy * step
            iy = np.clip(np.rint(py), 0, size - 1).astype(np.intp)
            ix = np.clip(np.rint(px), 0, size - 1).astype(np.intp)
            alive &= loose[iy, ix]
            if not alive.any():
                break
            run += alive * step
            if k < lic_steps:
                acc += np.where(alive, noise[iy, ix], 0)
                cnt += alive
            nx, ny = dx[iy, ix], dy[iy, ix]
            turn = np.where(nx * vx + ny * vy < 0, -1.0, 1.0).astype(np.float32)
            vx, vy = nx * turn, ny * turn
        runs[sign] = run
    out = []
    for values in (runs[1], runs[-1], acc / cnt):
        field = np.zeros((size, size), np.float32)
        field[ys, xs] = values
        out.append(field)
    return out


def _masked_blur(field, weight, sigma):
    return blur(field * weight, sigma) / np.maximum(blur(weight, sigma), 1e-4)


def _order(boxes):
    """Reading order of a character's parts: split left from right, top from bottom, then top-left first."""
    if len(boxes) <= 1:
        return [b[0] for b in boxes]
    best = None
    for axis in (0, 1):
        ranked = sorted(boxes, key=lambda b: b[1 + axis])
        hi = ranked[0][3 + axis]
        for i in range(1, len(ranked)):
            gap = ranked[i][1 + axis] - hi
            if gap >= 1 and (best is None or gap > best[0]):
                best = (gap, ranked[:i], ranked[i:])
            hi = max(hi, ranked[i][3 + axis])
    if best:
        return _order(best[1]) + _order(best[2])
    return [b[0] for b in sorted(boxes, key=lambda b: b[2] + 0.35 * b[1])]


def _written(body_h, streak_h, rng):
    """Arrival of the body at half resolution: part by part, each one along its own strokes."""
    hh, hw = body_h.shape
    labels, count = components(body_h)
    arrival = np.zeros((hh, hw), np.float32)
    if not count:
        return arrival
    yy, xx = np.mgrid[0:hh, 0:hw].astype(np.float32)
    boxes, parts = [], {}
    for label in range(1, count + 1):
        ys, xs = np.nonzero(labels == label)
        boxes.append((label, xs.min(), ys.min(), xs.max(), ys.max()))
        parts[label] = (ys, xs)
    sequence = _order(boxes)
    weights = np.array([len(parts[label][0]) ** 0.8 for label in sequence])
    weights = weights / weights.sum()
    wander = fbm((hh, hw), 0.12 * hh, rng, 2)
    start = 0.0
    lift = 0.025 if len(sequence) > 1 else 0.0
    span = 1.0 - lift * (len(sequence) - 1)
    for label, weight in zip(sequence, weights):
        ys, xs = parts[label]
        y0, x0 = ys.min(), xs.min()
        sub = labels[y0 : ys.max() + 1, x0 : xs.max() + 1] == label
        first = np.argmin(xs + 1.3 * ys)
        geo = geodesic(sub, [(int(ys[first] - y0), int(xs[first] - x0))])[ys - y0, xs - x0]
        geo = np.where(np.isfinite(geo), geo, geo[np.isfinite(geo)].max())
        geo = geo / max(geo.max(), 1.0)
        lean = 0.3 * xx[ys, xs] + yy[ys, xs]
        lean = (lean - lean.min()) / max(np.ptp(lean), 1.0)
        local = 0.7 * geo + 0.3 * lean + 0.05 * wander[ys, xs] + 0.05 * (streak_h[ys, xs] - 0.5)
        arrival[ys, xs] = start + rank01(local) * weight * span
        start += weight * span + lift
    return arrival


def _strays(size, u, solid, endness, dx, dy, tooth, rng):
    """A few drops and one flick thrown from the ends of two or three strokes."""
    alpha = np.zeros((size, size), np.float32)
    order = np.zeros((size, size), np.float32)
    ys, xs = np.nonzero(solid & (endness > 0.75))
    if not ys.size:
        return alpha, order
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    anchors = []
    for _ in range(40):
        i = rng.integers(ys.size)
        if all(np.hypot(xs[i] - ax, ys[i] - ay) > 0.3 * size for ax, ay in anchors):
            anchors.append((xs[i], ys[i]))
        if len(anchors) == 2 + int(rng.random() < 0.5):
            break
    margin = 0.03 * size

    def disc(cx, cy, r, vx, vy, stretch, strength, when):
        if not (margin < cx < size - margin and margin < cy < size - margin):
            return
        pad = int(r * stretch + 4)
        y0, y1 = max(0, int(cy) - pad), min(size, int(cy) + pad + 1)
        x0, x1 = max(0, int(cx) - pad), min(size, int(cx) + pad + 1)
        ox, oy = xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy
        along, across = ox * vx + oy * vy, -ox * vy + oy * vx
        d = np.hypot(along / stretch, across) + tooth[y0:y1, x0:x1] * r * 0.3
        a = np.clip((r - d) / 1.2 + 0.5, 0, 1) * strength
        region = alpha[y0:y1, x0:x1]
        np.copyto(order[y0:y1, x0:x1], when, where=a > region)
        np.maximum(region, a, out=region)

    flick_at = rng.integers(len(anchors))
    for n, (ax, ay) in enumerate(anchors):
        vx, vy = float(dx[ay, ax]), float(dy[ay, ax])
        turn = rng.normal(0, 0.35)
        vx, vy = vx * np.cos(turn) - vy * np.sin(turn), vx * np.sin(turn) + vy * np.cos(turn)
        base = n / len(anchors)
        for _ in range(int(rng.integers(3, 8))):
            far = rng.uniform(0.045, 0.2) * size
            side = rng.normal(0, 0.035) * size
            r = float(np.clip(rng.lognormal(0.9, 0.55), 1.2, 9.5)) * u
            disc(ax + vx * far - vy * side, ay + vy * far + vx * side, r, vx, vy, rng.uniform(1.0, 1.5), rng.uniform(0.75, 1.0), base + 0.3 * far / (0.2 * size) / len(anchors))
        if n == flick_at:
            length = rng.uniform(0.08, 0.15) * size
            bend = rng.normal(0, 0.25)
            gap = rng.uniform(0.04, 0.07) * size
            for t in np.linspace(0, 1, int(length / (1.2 * u))):
                if 0.45 < t < 0.95 and rng.random() < 0.28:
                    continue
                off = bend * length * t * t
                r = (3.2 * (1 - t) ** 1.4 + 0.7) * u
                disc(ax + vx * (gap + length * t) - vy * off, ay + vy * (gap + length * t) + vx * off, r, vx, vy, 1.6, 0.92 - 0.3 * t, base + 0.6 * t / len(anchors))
    return alpha, order


def brush_cell(mask, key, dry=1.0, weight=4.0, strays=True):
    """One character cell: returns its ink alpha, its local arrival at half size (0..1) and its ink area."""
    size = mask.shape[0]
    u = size / 768.0
    rng = rng_for(key)
    inside = mask > 0.5
    signed = dist_to(~inside, 64 * u) - dist_to(inside, 34 * u) + (mask - 0.5)
    tooth = fbm((size, size), 3.2 * u, rng, 2)
    rough = 1.5 * u * tooth + 1.1 * u * fbm((size, size), 11 * u, rng, 2) + 2.4 * u * fbm((size, size), 48 * u, rng, 2)
    signed = blur(signed, 0.7) + weight * u + rough
    body = np.clip(signed / 1.3 + 0.5, 0, 1)
    solid = signed > 0
    din, dout = np.maximum(signed, 0), np.maximum(-signed, 0)

    dx, dy, straight = _direction(mask, u)
    grain = blur(rng.random((size, size), dtype=np.float32), 0.95 * u)
    to_end, to_start, streak = _trace(solid, signed > -2.5 * u, dx, dy, grain, u, size)
    weight_map = solid.astype(np.float32)
    to_end = _masked_blur(to_end, weight_map, 3 * u)
    to_start = _masked_blur(to_start, weight_map, 3 * u)
    streak_u = np.zeros((size, size), np.float32)
    streak_u[solid] = rank01(streak[solid])
    endness = 1 - smoothstep(0.0, 0.2 * size, to_end)
    startness = 1 - smoothstep(0.0, 0.07 * size, to_start)
    longness = smoothstep(0.1 * size, 0.46 * size, to_start)

    quarter = resize(din, (size // 4, size // 4), Image.BOX)
    q8 = Image.fromarray(np.clip(quarter * 3 / u, 0, 255).astype(np.uint8), 'L').filter(ImageFilter.MaxFilter(11))
    width = blur(resize(np.asarray(q8, np.float32), (size, size)) * u / 3, 4 * u)
    ref = float(np.percentile(din[solid], 92)) if solid.any() else 1.0
    taper = 1 - smoothstep(0.3 * ref, 0.72 * ref, width)
    junction = smoothstep(1.02 * ref, 1.35 * ref, din)

    patch = smoothstep(0.55, 0.88, value_noise((size, size), 0.2 * size, rng))
    cloud = fbm((size, size), 0.16 * size, rng, 3)
    edge = 1 - smoothstep(0, 9 * u, din)
    patch = patch * smoothstep(0.45, 0.8, straight)
    lengthy = smoothstep(0.14 * size, 0.42 * size, to_start + to_end) * smoothstep(0.4, 0.8, straight)
    dryness = endness**1.25 * (0.08 + 0.34 * lengthy + 0.8 * taper) + 0.24 * patch * (0.3 + longness) + 0.06 * longness - 0.55 * startness
    dryness += 0.22 * edge * (endness * np.maximum(lengthy, taper) + patch)
    dryness = np.clip(dryness * dry * (0.3 + 0.7 * smoothstep(0.35, 0.75, straight)), 0, 1)
    tooth_u = np.clip(tooth * 0.9 + 0.5, 0, 1)
    comb = 0.78 * streak_u + 0.22 * tooth_u
    bare = smoothstep(-0.07, 0.07, dryness * 0.8 - comb) * smoothstep(0.02, 0.1, dryness)

    rim = (1 - smoothstep(0.5 * u, 4.5 * u, din)) * solid * (1 - dryness)
    thin = _masked_blur(dryness, weight_map, 14 * u)
    density = 1.03 + 0.03 * startness + 0.03 * junction + 0.05 * cloud + 0.03 * rim
    density -= 0.36 * smoothstep(0.12, 0.7, thin) + 0.07 * (comb - 0.5) * smoothstep(0.05, 0.4, dryness)
    density = np.clip(density, 0.55, 1.0)
    residue = 0.05 + 0.18 * tooth_u * (1 - dryness)
    alpha = body * (density * (1 - bare) + bare * residue)

    wetness = _masked_blur((1 - dryness) * (0.6 + 0.4 * startness + 0.4 * junction), weight_map, 12 * u)
    pool = smoothstep(0.62, 0.84, value_noise((size, size), 0.1 * size, rng))
    reach = size * (0.002 + 0.028 * pool) * np.clip(wetness, 0.15, 1.2)
    fibre = 0.5 * fbm((size, size), 2.2 * u, rng, 2) + 0.5 * fbm((size, size), 8 * u, rng, 2)
    spread = (dout + fibre * reach * 0.9 * smoothstep(0, 3 * u, dout)) / np.maximum(reach, 1.0)
    speckle = np.clip(0.62 + 1.1 * fbm((size, size), 1.7 * u, rng, 2), 0, 1)
    halo = (0.16 + 0.24 * pool) * np.clip(1 - spread, 0, 1) ** 1.3 * (0.45 + 0.55 * speckle)
    alpha = alpha + (1 - body) * halo * np.clip(wetness, 0, 1)

    stray_a = stray_t = None
    if strays:
        stray_a, stray_t = _strays(size, u, solid, endness, dx, dy, tooth, rng)
        alpha = np.maximum(alpha, stray_a * (0.9 + 0.1 * tooth_u))
    alpha = np.clip(alpha * (1 - 0.06 * tooth_u * smoothstep(0.985, 0.86, alpha)), 0, 1)
    alpha = np.where(alpha < 0.012, 0, alpha)

    body_h = half(body) > 0.4
    written = _written(body_h, half(streak_u), rng) * BODY_END
    filled = pull_push(blur(written, 0.6) / np.maximum(blur(body_h.astype(np.float32), 0.6), 1e-4) * 1.0, body_h.astype(np.float32))
    dout_h = half(dout) / 2.0
    soak = BLEED_FROM + (BLEED_TO - BLEED_FROM) * (0.7 * filled / BODY_END + 0.3 * np.clip(dout_h / (0.016 * size), 0, 1))
    arrival = filled + (soak - filled) * smoothstep(1.0, 3.0, dout_h)
    if strays:
        sa = half(stray_a)
        near = blur(sa, 1.5) > 0.02
        st = pull_push(half(stray_t * (stray_a > 0.05)) / np.maximum(half((stray_a > 0.05).astype(np.float32)), 1e-4), (sa > 0.05).astype(np.float32))
        st = STRAY_FROM + (1 - STRAY_FROM) * np.clip(st, 0, 1)
        arrival = np.where(near & (dout_h > 2.5), st, arrival)
    return alpha, np.clip(arrival, 0, 1), float(alpha.sum())


def giant_plate(face, text, key, cell=768, dry=1.0):
    """A column of giant characters, top to bottom: ink alpha and arrival for the whole plate."""
    n = len(text)
    cell = min(cell, (4096 // n) // 2 * 2)
    em = 0.82 * cell
    cells = []
    for i, char in enumerate(text):
        mask = np.zeros((cell, cell), np.float32)
        matrix = upright(face, char, cell / 2, (cell - em) / 2, em)
        if n == 1:
            x0, y0, x1, y1 = face.bounds(char)
            s = em / face.upm
            shift_x = cell / 2 - (matrix[4] + (x0 + x1) / 2 * s)
            shift_y = cell / 2 - (matrix[5] - (y0 + y1) / 2 * s)
            matrix = matrix[:4] + (matrix[4] + shift_x, matrix[5] + shift_y)
        raster(mask, face.outline(char)[0], matrix, 4)
        cells.append(brush_cell(mask, f'{key}/{i}', dry=dry))
    alpha = np.concatenate([c[0] for c in cells], 0)
    lengths = np.array([c[2] ** 0.5 for c in cells])
    lengths = lengths / lengths.sum()
    starts = np.concatenate([[0.0], np.cumsum(lengths)[:-1]])
    overlap = 0.12
    durations = lengths * (1 + overlap)
    if n > 1:
        starts = starts * (1 - durations[-1]) / starts[-1]
    else:
        durations = np.array([1.0])
    arrival = np.concatenate([np.clip(starts[i] + c[1] * durations[i], 0, 1) for i, c in enumerate(cells)], 0)
    return alpha, arrival
