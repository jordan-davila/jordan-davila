"""Glyph outlines from the brush fonts, with vertical forms, rasterised without any text engine."""

import numpy as np
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw

HANGING = (0x3001, 0x3002)


class _Flatten(BasePen):
    def __init__(self, glyph_set, steps=10):
        super().__init__(glyph_set)
        self.steps = steps
        self.contours = []

    def _moveTo(self, pt):
        self.contours.append([pt])

    def _lineTo(self, pt):
        self.contours[-1].append(pt)

    def _curveToOneQuad(self, p0, p1, p2):
        for i in range(1, self.steps + 1):
            t = i / self.steps
            a, b, c = (1 - t) ** 2, 2 * t * (1 - t), t * t
            self.contours[-1].append((a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]))

    def _qCurveToOne(self, p1, p2):
        self._curveToOneQuad(self.contours[-1][-1], p1, p2)

    def _curveToOne(self, p1, p2, p3):
        p0 = self.contours[-1][-1]
        for i in range(1, self.steps + 1):
            t = i / self.steps
            a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3
            self.contours[-1].append(
                (a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1])
            )


class Face:
    """One font: outlines per character, with the `vert` substitutions applied."""

    def __init__(self, path):
        self.font = TTFont(path)
        self.glyphs = self.font.getGlyphSet()
        self.cmap = self.font.getBestCmap()
        self.upm = self.font['head'].unitsPerEm
        self.ascent = self.font['OS/2'].sTypoAscender
        self.descent = self.font['OS/2'].sTypoDescender
        self.vert = {}
        gsub = self.font['GSUB'].table
        for record in gsub.FeatureList.FeatureRecord:
            if record.FeatureTag != 'vert':
                continue
            for index in record.Feature.LookupListIndex:
                for sub in gsub.LookupList.Lookup[index].SubTable:
                    sub = getattr(sub, 'ExtSubTable', sub)
                    self.vert.update(getattr(sub, 'mapping', {}))
        self._cache = {}

    def outline(self, char, vertical=True):
        """Contours in font units (y up) and the horizontal advance of one character."""
        key = (char, vertical)
        if key not in self._cache:
            name = self.cmap[ord(char)]
            if vertical:
                name = self.vert.get(name, name)
            pen = _Flatten(self.glyphs)
            self.glyphs[name].draw(pen)
            contours = [np.array(c, np.float64) for c in pen.contours if len(c) > 2]
            self._cache[key] = (contours, self.font['hmtx'][name][0])
        return self._cache[key]

    def bounds(self, char, vertical=True):
        """Ink bounds of a character in font units: x0, y0, x1, y1."""
        contours, _ = self.outline(char, vertical)
        pts = np.concatenate(contours)
        return pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max()


def is_latin(char):
    """True for the ASCII letters, digits and marks that are set sideways in a column."""
    return 0x21 <= ord(char) <= 0x7E


def raster(canvas, contours, matrix, ss):
    """Add contours to a float canvas with nonzero winding; matrix maps font units to canvas pixels."""
    a, b, c, d, e, f = matrix
    pts = [np.stack([p[:, 0] * a + p[:, 1] * c + e, p[:, 0] * b + p[:, 1] * d + f], 1) for p in contours]
    if not pts:
        return None
    every = np.concatenate(pts)
    h, w = canvas.shape
    x0 = int(np.clip(np.floor(every[:, 0].min()) - 1, 0, w))
    y0 = int(np.clip(np.floor(every[:, 1].min()) - 1, 0, h))
    x1 = int(np.clip(np.ceil(every[:, 0].max()) + 2, 0, w))
    y1 = int(np.clip(np.ceil(every[:, 1].max()) + 2, 0, h))
    if x1 <= x0 or y1 <= y0:
        return None
    bw, bh = (x1 - x0) * ss, (y1 - y0) * ss
    wind = np.zeros((bh, bw), np.int8)
    for p in pts:
        q = (p - (x0, y0)) * ss
        area = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])
        tile = Image.new('L', (bw, bh), 0)
        ImageDraw.Draw(tile).polygon([tuple(v) for v in q], fill=1)
        wind += np.asarray(tile, np.int8) * (1 if area > 0 else -1)
    cover = (wind != 0).reshape(y1 - y0, ss, x1 - x0, ss).mean((1, 3)).astype(np.float32)
    region = canvas[y0:y1, x0:x1]
    np.maximum(region, cover, out=region)
    return (y0, y1, x0, x1, cover)


def upright(face, char, cx, top, em, scale=1.0, angle=0.0):
    """Matrix placing an upright character's em box centred on cx with its top at `top`."""
    _, adv = face.outline(char)
    s = em / face.upm
    k = s * scale
    cos, sin = np.cos(angle), np.sin(angle)
    ox, oy = adv / 2.0, (face.ascent + face.descent) / 2.0
    px, py = cx, top + em / 2.0
    return (k * cos, k * sin, k * sin, -k * cos, px - k * (cos * ox + sin * oy), py - k * (sin * ox - cos * oy))


def sideways(face, baseline_x, pen_y, em):
    """Matrix for a Latin glyph turned a quarter clockwise, its baseline on a vertical line."""
    s = em / face.upm
    return (0.0, s, s, 0.0, baseline_x, pen_y)
