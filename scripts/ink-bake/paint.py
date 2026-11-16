"""Paintings, textures, the night ground, stars and bleed maps: white becomes alpha and every plate gets a painted order."""

import numpy as np
from PIL import Image

from inklib import blur, fbm, half, pull_push, rank01, resize, rng_for, smoothstep, value_noise


def lift(path, width=None):
    """A painting on white paper as straight-alpha ink: colour, alpha; composited on white it matches the source."""
    image = Image.open(path).convert('RGB')
    if width and image.width != width:
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    rgb = np.asarray(image, np.float32) / 255.0
    lum = rgb @ np.array((0.299, 0.587, 0.114), np.float32)
    bright = lum > np.percentile(lum, 60)
    paper = np.array([np.median(rgb[..., c][bright]) for c in range(3)], np.float32)
    rgb = np.clip(rgb / paper / 0.985, 0, 1)
    lum = rgb @ np.array((0.299, 0.587, 0.114), np.float32)
    alpha = np.maximum(1 - lum * lum, 1 - rgb.min(-1))
    alpha = alpha * smoothstep(0.02, 0.09, blur(alpha, 1.2) + 0.5 * alpha)
    safe = np.maximum(alpha, 1e-3)[..., None]
    colour = np.clip((rgb - (1 - safe)) / safe, 0, 1)
    weight = (alpha > 0.04).astype(np.float32)
    firm = smoothstep(0.12, 0.55, alpha)[..., None]
    calm = np.dstack([blur(pull_push(colour[..., c], weight), 6) for c in range(3)])
    colour = calm + (colour - calm) * firm
    return colour * 255.0, alpha


def _order(alpha, field, rng, fibre=0.03):
    inked = half(alpha) > 0.012
    field = field + fibre * fbm(field.shape, 5, rng, 2)
    arrival = np.zeros_like(field)
    arrival[inked] = rank01(field[inked])
    return pull_push(arrival, inked.astype(np.float32))


def washes_first(alpha, key, sweep=(1.0, 0.0), centre=None, lean=0.42, dark=0.38):
    """Arrival for a painting: pale washes before dark accents, swept loosely one way or outward from a centre."""
    rng = rng_for(key)
    small = half(alpha)
    h, w = small.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    if centre:
        travel = np.hypot((xx / w - centre[0]) * w / h, yy / h - centre[1])
    else:
        length = np.hypot(*sweep)
        travel = (xx / w * sweep[0] + yy / h * sweep[1]) / length
    inked = small > 0.012
    travel = (travel - travel[inked].min()) / max(np.ptp(travel[inked]), 1e-6)
    depth = blur(small, 2.2)
    wander = fbm((h, w), 0.13 * w, rng, 3) * 0.5 + 0.5
    return _order(alpha, lean * travel + dark * depth + (1 - lean - dark) * wander, rng)


def stone_by_stone(alpha, key):
    """Arrival for the stacked stones: the bottom stone first, then each stone above it in turn."""
    rng = rng_for(key)
    small = half(alpha)
    h, w = small.shape
    rows = blur((small > 0.3).sum(1).astype(np.float32)[:, None], 4)[:, 0]
    inked_rows = np.flatnonzero(rows > 0.05 * rows.max())
    top, bottom = inked_rows.min(), inked_rows.max()
    reach, near = int(0.022 * h), int(0.12 * h)
    dips = []
    for y in range(top + reach, bottom - reach):
        if rows[y] == rows[y - reach : y + reach + 1].min():
            dips.append((rows[y] / min(rows[max(top, y - near) : y].max(), rows[y : min(bottom, y + near)].max()), y))
    cuts = []
    for depth, y in sorted(dips):
        if depth <= 0.95 and all(abs(y - c) > 0.075 * h for c in cuts):
            cuts.append(y)
    cuts.sort()
    edges = [top] + cuts + [bottom + 1]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    band = np.zeros((h, w), np.float32)
    count = len(edges) - 1
    for i in range(count):
        y0, y1 = edges[i], edges[i + 1]
        band[y0:y1] = (count - 1 - i) + (y1 - yy[y0:y1]) / max(y1 - y0, 1) * 0.55
    band[:top] = count
    band[bottom + 1 :] = 0
    depth = blur(small, 2.2)
    wander = fbm((h, w), 0.1 * w, rng, 3) * 0.5 + 0.5
    return _order(alpha, band + 0.38 * depth + 0.22 * wander + 0.12 * xx / w, rng), count


def outward(alpha, key):
    """Arrival for splatter: outward from the densest point."""
    rng = rng_for(key)
    small = half(alpha)
    h, w = small.shape
    cy, cx = np.unravel_index(np.argmax(blur(small, 0.03 * w)), small.shape)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    far = np.hypot(xx - cx, yy - cy) / np.hypot(w, h)
    return _order(alpha, far + 0.05 * fbm((h, w), 0.06 * w, rng, 2), rng, fibre=0.01)


def night_ground(path, key, size=(2048, 1024), edge=0.2):
    """The night flood: the brushed edge on the left, solid ink, the same edge mirrored on the right."""
    rng = rng_for(key)
    width, height = size
    grey = np.asarray(Image.open(path).convert('L'), np.float32) / 255.0
    white = np.percentile(grey, 99.5)
    black = np.percentile(grey[:, int(grey.shape[1] * 0.7) :], 60)
    alpha = np.clip((white * 0.975 - grey) / (white * 0.975 - black - 0.01), 0, 1)
    alpha = np.where(alpha > 0.985, 1.0, alpha) * smoothstep(0.02, 0.08, blur(alpha, 1.2) + 0.5 * alpha)
    first = int(np.argmax(alpha.mean(0) > 0.03))
    solid = int(np.argmax(alpha.min(0) > 0.97))
    crop = alpha[:, max(0, first - 48) : solid + 8]
    side = np.clip(resize(crop, (int(width * edge), height), Image.LANCZOS), 0, 1)
    side = np.where(side > 0.985, 1.0, np.where(side < 0.012, 0.0, side))
    alpha = np.concatenate([side, np.ones((height, width - 2 * side.shape[1]), np.float32), side[:, ::-1]], 1)
    small = half(alpha)
    h, w = small.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    front = xx / w + 0.11 * fbm((h, w), 0.2 * w, rng, 3) + 0.05 * fbm((h, w), 0.05 * w, rng, 3) + 0.016 * fbm((h, w), 9, rng, 3)
    for _ in range(8):
        sx, sy = rng.uniform(0.25, 0.9) * w, rng.uniform(0.1, 0.9) * h
        reach = rng.uniform(0.025, 0.06) * w
        d = np.hypot(xx - sx, yy - sy) * (1 + 0.5 * fbm((h, w), 46, rng, 3))
        front -= rng.uniform(0.07, 0.15) * np.exp(-((d / reach) ** 2))
    return alpha, _order(alpha, front, rng, fibre=0.0)


def stars(path, key):
    """Stars as pale ink: alpha from luminance, each star arriving at its own random moment."""
    rng = rng_for(key)
    grey = np.asarray(Image.open(path).convert('L'), np.float32) / 255.0
    floor = np.percentile(grey, 35)
    alpha = np.clip((grey - floor - 0.015) / (0.96 - floor), 0, 1)
    small = half(alpha)
    h, w = small.shape
    points = small - blur(small, 3) > 0.05
    blocks = rng.random((h // 5 + 1, w // 5 + 1), dtype=np.float32).repeat(5, 0).repeat(5, 1)[:h, :w]
    haze = fbm((h, w), 0.07 * w, rng, 3) * 0.5 + 0.5
    mist = 0.15 + 0.7 * haze
    field = np.where(points, np.minimum(blocks, mist), mist)
    inked = small > 0.012
    arrival = np.zeros_like(field)
    arrival[inked] = rank01(field[inked])
    return alpha, pull_push(arrival, inked.astype(np.float32))


def bleed(key, size=(1024, 640)):
    """An arrival map for footage: ink blooming from two to four seeds with fibrous, uneven fronts."""
    rng = rng_for(key)
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    wx = xx + 46 * fbm((h, w), 150, rng, 3) + 9 * fbm((h, w), 28, rng, 2)
    wy = yy + 46 * fbm((h, w), 150, rng, 3) + 9 * fbm((h, w), 28, rng, 2)
    speed = 1 + 0.3 * fbm((h, w), 90, rng, 3)
    field = np.full((h, w), np.inf, np.float32)
    for _ in range(int(rng.integers(2, 5))):
        sx, sy = rng.uniform(0.12, 0.88) * w, rng.uniform(0.15, 0.85) * h
        stretch, tilt = rng.uniform(0.7, 1.4), rng.uniform(0, np.pi)
        ox, oy = wx - sx, wy - sy
        ax, ay = ox * np.cos(tilt) + oy * np.sin(tilt), -ox * np.sin(tilt) + oy * np.cos(tilt)
        field = np.minimum(field, np.hypot(ax * stretch, ay / stretch) * speed / w + rng.uniform(0.0, 0.12))
    veins = (1 - np.abs(fbm((h, w), 34, rng, 3))) ** 3 + 0.6 * (1 - np.abs(fbm((h, w), 11, rng, 2))) ** 3
    field = field - 0.03 * veins + 0.035 * fbm((h, w), 44, rng, 3) + 0.014 * fbm((h, w), 6, rng, 2)
    return rank01(blur(field, 0.7))

