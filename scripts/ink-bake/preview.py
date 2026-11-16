"""Review strips: plates composited over paper at several progress values with a simple wet front."""

import json
import os
import sys

import numpy as np
from PIL import Image

from inklib import ARRIVAL_MAX, PAPER, smoothstep

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(HERE, '..', '..'))
INK = os.path.join(APP, 'public', 'ink')
REVIEW = os.path.normpath(os.path.join(APP, '..', '..', 'catalog', 'version-26', 'review'))
BAKE = os.path.normpath(os.path.join(APP, '..', '..', 'catalog', 'version-26', 'art', 'bake'))
STEPS = (0.2, 0.4, 0.6, 0.8, 1.0)
NIGHT = (0x0E, 0x0E, 0x0F)


def load(plate):
    """A plate's colour, alpha and arrival (0..1, at the ink's size) from the files in public/ink."""
    arrival = Image.open(os.path.join(APP, 'public', plate['arrival'].lstrip('/'))).convert('L')
    if plate.get('ink'):
        ink = np.asarray(Image.open(os.path.join(APP, 'public', plate['ink'].lstrip('/'))).convert('RGBA'), np.float32)
        rgb, alpha = ink[..., :3], ink[..., 3] / 255.0
    else:
        w, h = arrival.size
        rgb, alpha = np.full((h, w, 3), 30, np.float32), np.ones((h, w), np.float32)
    arrival = arrival.resize((alpha.shape[1], alpha.shape[0]), Image.BILINEAR)
    return rgb, alpha, np.asarray(arrival, np.float32) / ARRIVAL_MAX


def reveal(rgb, alpha, arrival, progress, paper=PAPER):
    """One frame: ink where progress has passed arrival, darker just behind the front, paler until dry."""
    if progress >= 1:
        shown, wet, rim = alpha, 0.0, 0.0
    else:
        age = progress - arrival
        seen = smoothstep(-0.012, 0.012, age)
        wet = seen * (1 - smoothstep(0.0, 0.1, age))
        rim = seen * (1 - smoothstep(0.0, 0.03, age))
        shown = np.clip(alpha * seen * (1 - 0.14 * wet) + 0.3 * rim * alpha, 0, 1)
    colour = rgb * (1 - 0.2 * np.asarray(rim)[..., None]) if progress < 1 else rgb
    out = np.asarray(paper, np.float32) * (1 - shown[..., None]) + colour * shown[..., None]
    return Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8), 'RGB')


def fit(image, box):
    """An image scaled to fit a box, centred on paper."""
    image = image.copy()
    image.thumbnail(box, Image.LANCZOS)
    tile = Image.new('RGB', box, PAPER)
    tile.paste(image, ((box[0] - image.width) // 2, (box[1] - image.height) // 2))
    return tile


def sheet(tiles, columns, gap=12, paper=PAPER):
    """Tiles of one size laid out in rows."""
    w, h = tiles[0].size
    rows = (len(tiles) + columns - 1) // columns
    out = Image.new('RGB', (columns * w + (columns + 1) * gap, rows * h + (rows + 1) * gap), paper)
    for i, tile in enumerate(tiles):
        out.paste(tile, (gap + (i % columns) * (w + gap), gap + (i // columns) * (h + gap)))
    return out


def progress_strip(plate, box, paper=PAPER):
    """One plate at the five progress values, left to right."""
    rgb, alpha, arrival = load(plate)
    return sheet([fit(reveal(rgb, alpha, arrival, p, paper), box) for p in STEPS], len(STEPS), paper=paper)


def full_sheet(plates, ids, box, columns, paper=PAPER):
    """Several plates at full ink in one sheet."""
    tiles = []
    for plate_id in ids:
        rgb, alpha, arrival = load(plates[plate_id])
        tiles.append(fit(reveal(rgb, alpha, arrival, 1.0, paper), box))
    return sheet(tiles, columns, paper=paper)


def mixed_sheet(plates, ids, box, columns, at=(0.5, 1.0), paper=PAPER):
    """Several plates, each shown part way and at full ink."""
    tiles = []
    for plate_id in ids:
        rgb, alpha, arrival = load(plates[plate_id])
        tiles += [fit(reveal(rgb, alpha, arrival, p, paper), box) for p in at]
    return sheet(tiles, columns * len(at), paper=paper)


def focal_points(plates):
    """Where the densest ink sits in each project painting, for a tall 1:3.4 slice: {slug: [x, y]}."""
    points = {}
    for plate_id, plate in plates.items():
        if not plate_id.startswith('project-'):
            continue
        _, alpha, _ = load(plate)
        h, w = alpha.shape
        weight = alpha**1.5
        span = int(h / 3.4)
        columns = np.concatenate([[0], np.cumsum(weight.sum(0))])
        x0 = int(np.argmax(columns[span:] - columns[:-span]))
        rows = weight[:, x0 : x0 + span].sum(1)
        cols = weight[:, x0 : x0 + span].sum(0)
        x = (x0 + float((cols * np.arange(span)).sum() / cols.sum())) / w
        y = float((rows * np.arange(h)).sum() / rows.sum()) / h
        half_span = span / 2 / w
        points[plate_id[len('project-'):]] = [round(min(max(x, half_span), 1 - half_span), 3), round(y, 3)]
    return points


def focal_sheet(plates):
    """Each project painting with its tall slice outlined in red."""
    from PIL import ImageDraw

    points = json.load(open(os.path.join(BAKE, 'focal-points.json')))
    tiles = []
    for slug, (x, y) in points.items():
        rgb, alpha, arrival = load(plates[f'project-{slug}'])
        image = reveal(rgb, alpha, arrival, 1.0).resize((480, 320), Image.LANCZOS)
        draw = ImageDraw.Draw(image)
        span = 320 / 3.4
        draw.rectangle([x * 480 - span / 2, 1, x * 480 + span / 2, 318], outline=(247, 60, 60), width=2)
        draw.ellipse([x * 480 - 5, y * 320 - 5, x * 480 + 5, y * 320 + 5], fill=(247, 60, 60))
        tiles.append(image)
    return sheet(tiles, 4)


def write_all():
    """Every review strip the brief lists, from the baked manifest."""
    plates = json.load(open(os.path.join(INK, 'plates.json')))
    os.makedirs(REVIEW, exist_ok=True)
    by = lambda prefix: [k for k in plates if k.startswith(prefix)]
    out = lambda name, image: image.save(os.path.join(REVIEW, name), optimize=True)
    out('bake-titles.png', full_sheet(plates, by('title-'), (300, 900), 14))
    out('bake-numbers.png', full_sheet(plates, by('num-'), (150, 450), 12))
    out('bake-title-koi-strip.png', progress_strip(plates['title-koi'], (640, 640)))
    out('bake-title-work-strip.png', progress_strip(plates['title-work'], (440, 880)))
    out('bake-inscriptions.png', full_sheet(plates, by('line-') + by('check-'), (90, 1150), 20))
    out('bake-inscriptions-long.png', mixed_sheet(plates, by('long-'), (560, 760), 3, at=(0.5, 1.0)))
    out('bake-stamps-marks.png', mixed_sheet(plates, by('stamp-') + by('mark-'), (300, 300), 4, at=(0.5, 1.0)))
    out('bake-paintings.png', mixed_sheet(plates, by('paint-') + by('tex-'), (420, 420), 3, at=(0.35, 0.7, 1.0)))
    out('bake-projects.png', mixed_sheet(plates, by('project-'), (480, 320), 1, at=(0.25, 0.5, 0.75, 1.0)))
    night = progress_strip(plates['ground-night'], (600, 300))
    sky = progress_strip(plates['tex-stars'], (600, 400), paper=NIGHT)
    both = Image.new('RGB', (night.width, night.height + sky.height), PAPER)
    both.paste(night, (0, 0))
    both.paste(sky, (0, night.height))
    out('bake-night-strip.png', both)
    out('bake-projects-focal.png', focal_sheet(plates))
    out('bake-bleeds.png', mixed_sheet(plates, by('bleed-'), (400, 250), 1, at=(0.15, 0.4, 0.7, 0.9)))


if __name__ == '__main__':
    if len(sys.argv) > 1:
        manifest = json.load(open(os.path.join(INK, 'plates.json')))
        for plate_id in sys.argv[1:]:
            target = os.path.join(REVIEW, f'bake-{plate_id}-strip.png')
            plate = manifest[plate_id]
            progress_strip(plate, (640, int(640 * plate['h'] / plate['w']))).save(target)
            print(target)
    else:
        write_all()
