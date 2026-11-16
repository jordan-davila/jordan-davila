"""Numpy and Pillow helpers shared by the ink bake: noise, blur, distance, fill, file output."""

import heapq
import zlib

import numpy as np
from PIL import Image

BLACK = (0x0E, 0x0E, 0x0F)
VERMILION = (0xF7, 0x3C, 0x3C)
STAR = (0xF4, 0xF4, 0xF2)
PAPER = (0xFA, 0xFA, 0xFA)
ARRIVAL_MAX = 250


def rng_for(key):
    """A generator seeded by a plate id, so every bake is identical."""
    return np.random.default_rng(zlib.crc32(key.encode()))


def smoothstep(a, b, x):
    """Hermite step from a to b, vectorised."""
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _box(a, r, axis):
    if r <= 0:
        return a
    a = np.moveaxis(a, axis, 0)
    pad = np.concatenate([np.repeat(a[:1], r + 1, 0), a, np.repeat(a[-1:], r, 0)], 0)
    c = np.cumsum(pad, 0, dtype=np.float64)
    out = (c[2 * r + 1 :] - c[: -2 * r - 1]) / (2 * r + 1)
    return np.moveaxis(out.astype(np.float32), 0, axis)


def blur(a, sigma):
    """Gaussian blur of a float image, as three box passes."""
    a = np.asarray(a, dtype=np.float32)
    if sigma < 0.3:
        return a
    if sigma < 0.9:
        k = min(0.33, sigma * sigma / 2.0)
        for axis in (0, 1):
            m = np.moveaxis(a, axis, 0)
            p = np.concatenate([m[:1], m, m[-1:]], 0)
            a = np.moveaxis(p[1:-1] * (1 - 2 * k) + (p[:-2] + p[2:]) * k, 0, axis)
        return a
    n = 3
    w = np.sqrt(12 * sigma * sigma / n + 1)
    wl = int(np.floor(w))
    wl -= 1 - wl % 2
    m = round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4))
    for i in range(n):
        r = (wl if i < m else wl + 2) // 2
        a = _box(_box(a, r, 0), r, 1)
    return a


def resize(a, size, resample=Image.BICUBIC):
    """Resample a float image to (w, h)."""
    return np.asarray(Image.fromarray(np.asarray(a, dtype=np.float32), 'F').resize(size, resample))


def value_noise(shape, scale, rng):
    """Smooth noise in 0..1 with features about `scale` pixels wide."""
    h, w = shape
    gh, gw = int(np.ceil(h / scale)) + 3, int(np.ceil(w / scale)) + 3
    grid = rng.random((gh, gw), dtype=np.float32)
    big = resize(grid, (int(gw * scale) + 1, int(gh * scale) + 1))
    oy, ox = int(scale * rng.random()), int(scale * rng.random())
    return np.clip(big[oy + int(scale) : oy + int(scale) + h, ox + int(scale) : ox + int(scale) + w], 0, 1)


def fbm(shape, scale, rng, octaves=3, gain=0.5):
    """Layered value noise, roughly -1..1."""
    out = np.zeros(shape, np.float32)
    amp, total = 1.0, 0.0
    for _ in range(octaves):
        out += (value_noise(shape, max(scale, 1.01), rng) - 0.5) * 2 * amp
        total += amp
        amp *= gain
        scale /= 2.0
    return out / total


def rank01(values):
    """Values replaced by their rank, spread evenly over 0..1."""
    flat = values.ravel()
    order = np.argsort(flat, kind='stable')
    ranks = np.empty(flat.size, np.float32)
    ranks[order] = np.linspace(0, 1, flat.size, dtype=np.float32)
    return ranks.reshape(values.shape)


def dist_to(mask, cap):
    """Euclidean distance from every pixel to the nearest True pixel of mask, capped."""
    h, w = mask.shape
    cap = int(cap)
    xs = np.arange(w, dtype=np.float32)[None, :]
    left = np.maximum.accumulate(np.where(mask, xs, -1e6), axis=1)
    right = np.minimum.accumulate(np.where(mask, xs, 1e6)[:, ::-1], axis=1)[:, ::-1]
    g = np.minimum(np.minimum(xs - left, right - xs), cap).astype(np.float32)
    g2 = g * g
    best = g2.copy()
    for dy in range(1, cap + 1):
        add = np.float32(dy * dy)
        np.minimum(best[dy:], g2[:-dy] + add, out=best[dy:])
        np.minimum(best[:-dy], g2[dy:] + add, out=best[:-dy])
    return np.minimum(np.sqrt(best), cap)


def sample(a, x, y):
    """Nearest-pixel lookup at float coordinates, clamped to the image."""
    h, w = a.shape
    return a[np.clip(np.rint(y), 0, h - 1).astype(np.intp), np.clip(np.rint(x), 0, w - 1).astype(np.intp)]


def warp(a, dx, dy):
    """Bilinear lookup of a at every pixel displaced by (dx, dy)."""
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    x = np.clip(xx + dx, 0, w - 1.001)
    y = np.clip(yy + dy, 0, h - 1.001)
    x0, y0 = x.astype(np.intp), y.astype(np.intp)
    fx, fy = x - x0, y - y0
    top = a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx
    bot = a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx
    return top * (1 - fy) + bot * fy


def pull_push(values, weight):
    """Fill pixels of zero weight from their weighted neighbours, coarse to fine."""
    values = np.asarray(values, np.float32)
    weight = np.asarray(weight, np.float32)
    h, w = values.shape
    if h <= 2 or w <= 2 or weight.min() > 0:
        mean = (values * weight).sum() / max(weight.sum(), 1e-6)
        return np.where(weight > 0, values, mean)
    h2, w2 = (h + 1) // 2, (w + 1) // 2
    vw = np.zeros((h2 * 2, w2 * 2), np.float32)
    ww = np.zeros((h2 * 2, w2 * 2), np.float32)
    vw[:h, :w] = values * weight
    ww[:h, :w] = weight
    cv = vw.reshape(h2, 2, w2, 2).sum((1, 3))
    cw = ww.reshape(h2, 2, w2, 2).sum((1, 3))
    coarse = pull_push(cv / np.maximum(cw, 1e-6), np.minimum(cw, 1.0))
    up = resize(coarse, (w2 * 2, h2 * 2), Image.BILINEAR)[:h, :w]
    return np.where(weight > 0, values, up)


def components(mask):
    """Label the 8-connected parts of a small boolean mask; returns labels (0 is empty) and the count."""
    h, w = mask.shape
    labels = np.zeros((h, w), np.int32)
    flat = mask.ravel()
    lab = labels.ravel()
    count = 0
    for start in np.flatnonzero(flat):
        if lab[start]:
            continue
        count += 1
        lab[start] = count
        stack = [int(start)]
        while stack:
            p = stack.pop()
            y, x = divmod(p, w)
            for ny in (y - 1, y, y + 1):
                if ny < 0 or ny >= h:
                    continue
                for nx in (x - 1, x, x + 1):
                    if nx < 0 or nx >= w:
                        continue
                    q = ny * w + nx
                    if flat[q] and not lab[q]:
                        lab[q] = count
                        stack.append(q)
    return labels, count


def geodesic(mask, seeds):
    """Shortest path length inside a boolean mask from seed pixels (y, x); inf where unreachable."""
    h, w = mask.shape
    flat = mask.ravel()
    dist = np.full(h * w, np.inf)
    heap = []
    for y, x in seeds:
        dist[y * w + x] = 0.0
        heap.append((0.0, y * w + x))
    heapq.heapify(heap)
    steps = ((-1, 0, 1.0), (1, 0, 1.0), (0, -1, 1.0), (0, 1, 1.0), (-1, -1, 1.4142), (-1, 1, 1.4142), (1, -1, 1.4142), (1, 1, 1.4142))
    while heap:
        d, p = heapq.heappop(heap)
        if d > dist[p]:
            continue
        y, x = divmod(p, w)
        for dy, dx, cost in steps:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w:
                q = ny * w + nx
                if flat[q] and d + cost < dist[q]:
                    dist[q] = d + cost
                    heapq.heappush(heap, (d + cost, q))
    return dist.reshape(h, w)


def half(a):
    """A float image at half resolution, by area average."""
    return resize(a, (max(1, a.shape[1] // 2), max(1, a.shape[0] // 2)), Image.BOX)


def to_arrival(arr01):
    """Arrival in 0..1 as 8-bit grey, with the last ink at ARRIVAL_MAX."""
    return np.clip(np.rint(np.clip(arr01, 0, 1) * ARRIVAL_MAX), 0, 255).astype(np.uint8)


def save_ink(path, rgb, alpha):
    """Write a straight-alpha ink plate as webp, keeping colour under transparent pixels."""
    a8 = np.clip(np.rint(alpha * 255), 0, 255).astype(np.uint8)
    if isinstance(rgb, tuple):
        plane = np.empty(alpha.shape + (3,), np.uint8)
        plane[:] = rgb
    else:
        plane = np.clip(np.rint(rgb), 0, 255).astype(np.uint8)
    Image.fromarray(np.dstack([plane, a8]), 'RGBA').save(path, 'WEBP', quality=84, alpha_quality=90, method=6, exact=True)


def save_arrival(path, arr8):
    """Write an arrival map as lossless grey webp."""
    Image.fromarray(arr8, 'L').save(path, 'WEBP', lossless=True, quality=100, method=6)
