"""Bake every ink plate and public/ink/plates.json from content/japanese.ts and the paintings. Run with `pnpm ink`."""

import argparse
import json
import os
import shutil
import subprocess
import sys
from multiprocessing import Pool

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

import brush  # noqa: E402
import paint  # noqa: E402
import press  # noqa: E402
import script  # noqa: E402
from glyphs import Face  # noqa: E402
from inklib import BLACK, STAR, save_arrival, save_ink, to_arrival  # noqa: E402

APP = os.path.normpath(os.path.join(HERE, '..', '..'))
ROOT = os.path.normpath(os.path.join(APP, '..', '..'))
OUT = os.path.join(APP, 'public', 'ink')
FONTS = os.path.join(ROOT, 'builds', '_fonts-src', 'brush')
ART24 = os.path.join(ROOT, 'archive', 'catalog', 'version-24', 'art')
ART26 = os.path.join(ROOT, 'catalog', 'version-26', 'art')

PORTRAIT_SOURCE = os.path.join(ART26, 'portrait', 'portrait-b.png')
HERO_PORTRAIT = os.path.join(ART26, 'portrait', 'hero-portrait-d-paper.png')  # The About hero: ink bust, currents round the shoulders, the lower third bare paper.

PAINTINGS = {
    'paint-cat': ('cat.png', {'sweep': (0.5, -1.0)}),
    'paint-stones': ('stones.png', 'stones'),
    'paint-ridge-far': ('ridge-far.png', {'sweep': (1.0, 0.15)}),
    'paint-ridge-near': (os.path.join(ART26, 'ridge', 'ridge-near-full-a.png'), {'sweep': (1.0, 0.35)}),
    'paint-reeds': ('reeds.png', {'sweep': (0.25, -1.0)}),
    'paint-crane': ('crane.png', {'sweep': (0.15, 1.0)}),
    'paint-about-far': (os.path.join(ART26, 'pages', 'about-far-plate.png'), {'sweep': (1.0, 0.25)}),
    'paint-about-near': (os.path.join(ART26, 'pages', 'about-near-plate.png'), {'sweep': (0.25, -1.0)}),
    'paint-work-far': (os.path.join(ART26, 'pages', 'work-far-plate.png'), {'sweep': (-1.0, 0.1)}),
    'paint-work-near': (os.path.join(ART26, 'pages', 'work-near-plate.png'), {'sweep': (-0.3, -1.0)}),
    'paint-audits-far': (os.path.join(ART26, 'pages', 'audits-far-plate.png'), {'sweep': (-1.0, 0.0)}),
    'paint-audits-near': (os.path.join(ART26, 'pages', 'audits-near-plate.png'), {'sweep': (0.1, 1.0)}),
    'paint-about-hero': (HERO_PORTRAIT, {'sweep': (0.1, 1.0), 'lean': 0.5}),
    'paint-agents-near': (os.path.join(ART26, 'pages', 'agents-near-plate.png'), {'sweep': (0.0, -1.0)}),
    'paint-contact-near': (os.path.join(ART26, 'pages', 'contact-near-plate.png'), {'sweep': (1.0, 0.1)}),
}
PROJECTS = {
    'zacapa-rum': {'sweep': (1.0, -0.1)},
    'smirnoff': {'sweep': (0.3, -1.0)},
    'guinness': {'sweep': (1.0, -0.25)},
    'donjulio': {'sweep': (0.2, 1.0)},
    'galaxy-asset-management': {'centre': (0.61, 0.24), 'lean': 0.5, 'dark': 0.3},
    'galaxy-gravity': {'sweep': (1.0, 0.0), 'lean': 0.55, 'dark': 0.28},
    'lawt': {'sweep': (0.0, 1.0)},
    'site-audits': {'sweep': (1.0, 0.4)},
}
LEAVES = {
    'pine': {'sweep': (1.0, 0.5)},
    'geese': {'sweep': (-1.0, 0.6)},
    'mountain': {'sweep': (0.3, -1.0)},
    'bamboo': {'sweep': (0.0, -1.0)},
    'plum': {'sweep': (-1.0, 0.6)},
    'willow': {'sweep': (0.1, 1.0)},
    'boat': {'sweep': (1.0, 0.0)},
}
TEXTURES = {
    'tex-splatter-a': ('splatter-a.png', 'outward'),
    'tex-splatter-b': ('splatter-b.png', 'outward'),
    'tex-splatter-c': ('splatter-c.png', {'sweep': (1.0, -0.2), 'lean': 0.8, 'dark': 0.05}),
    'tex-wash-a': ('wash-a.png', {'centre': (0.5, 0.5), 'lean': 0.4, 'dark': 0.3}),
    'tex-wash-b': ('wash-b.png', {'sweep': (1.0, 0.1), 'lean': 0.7, 'dark': 0.1}),
}
MARKS = {
    'mark-circle-1': ('circle', {'size': (1024, 448)}),
    'mark-circle-2': ('circle', {'size': (768, 640), 'turn': 1.1, 'start': -1.9, 'weight': 0.064}),
    'mark-circle-3': ('circle', {'size': (1024, 352), 'turn': 1.04, 'start': -2.7, 'weight': 0.1}),
    'mark-tick-1': ('tick', {}),
    'mark-tick-2': ('tick', {'lean': 0.06}),
    'mark-tick-3': ('tick', {'lean': -0.05}),
    'mark-underline-1': ('underline', {}),
    'mark-underline-2': ('underline', {'size': (1024, 128)}),
    'mark-enso': ('enso', {}),
}

FOCAL_BY_EYE = {'smirnoff': [0.74, 0.47], 'galaxy-asset-management': [0.64, 0.3], 'site-audits': [0.57, 0.58]}

_faces = {}


def face(name):
    """A brush font, loaded once per process."""
    if name not in _faces:
        _faces[name] = Face(os.path.join(FONTS, f'Yuji{name}-Regular.ttf'))
    return _faces[name]


def strings():
    """Every Japanese string, read from content/japanese.ts through node."""
    done = subprocess.run(['node', os.path.join(HERE, 'strings.mjs')], capture_output=True, text=True, check=True, cwd=APP)
    return json.loads(done.stdout)


def jobs(text):
    """The full list of plates as (id, kind, maker, arguments)."""
    out = []
    for key, value in text['titles'].items():
        out.append((f'title-{key}', 'kanji', 'giant', (value,)))
    for number, value in text['numbers'].items():
        out.append((f'num-{number}', 'kanji', 'giant', (value,)))
    for group in ('person', 'lines'):
        for key, value in text[group].items():
            out.append((f'line-{key}', 'inscription', 'column', (value, (len(value) + 1) // 2 if key == 'standfirst' else None)))
    for key, value in text['checks'].items():
        out.append((f'check-{key}', 'inscription', 'column', (value, None)))
    out.append(('long-bio1', 'inscription', 'column', (text['long']['bio1'], 16)))
    out.append(('long-bio2', 'inscription', 'column', (text['long']['bio2'], 16)))
    for i, value in enumerate(text['long']['highlights']):
        out.append((f'long-highlight-{i + 1}', 'inscription', 'column', (value, 16)))
    for key in ('passed', 'inspected', 'done', 'finalProof', 'firstProof'):
        out.append((f'stamp-{key}', 'stamp', 'stamp', (text['poster'][key],)))
    out.append(('stamp-seal', 'stamp', 'seal', ()))
    for key, (maker, options) in MARKS.items():
        out.append((key, 'stamp', 'mark', (maker, options)))
    for key, (file, how) in PAINTINGS.items():
        out.append((key, 'painting', 'painting', (os.path.join(ART24, file), how, None)))
    out.append(('paint-portrait', 'painting', 'painting', (PORTRAIT_SOURCE, {'sweep': (0.15, 1.0)}, None)))
    for file in sorted(os.listdir(os.path.join(ART26, 'projects'))):
        if not file.endswith('.png'):
            continue
        slug = file[:-4]
        how = PROJECTS.get(slug, {'sweep': (1.0, 0.0)})
        faded = os.path.join(ART26, 'projects', 'plate', file)
        source = faded if os.path.exists(faded) else os.path.join(ART26, 'projects', file)
        out.append((f'project-{slug}', 'painting', 'painting', (source, how, 1536)))
    for key, how in LEAVES.items():
        out.append((f'leaf-{key}', 'painting', 'painting', (os.path.join(ART26, 'leaves', f'leaf-{key}.png'), how, None)))
    for key, (file, how) in TEXTURES.items():
        out.append((key, 'texture', 'painting', (os.path.join(ART26, 'texture', file), how, None)))
    out.append(('ground-night', 'ground', 'night', ()))
    out.append(('tex-stars', 'texture', 'stars', ()))
    for i in range(1, 5):
        out.append((f'bleed-{i}', 'bleed', 'bleed', ()))
    return out


def make(job):
    """Bake one plate, write its files and return its manifest entry."""
    plate_id, kind, maker, args = job
    rgb = BLACK
    if maker == 'giant':
        alpha, arrival = brush.giant_plate(face('Boku'), args[0], plate_id)
    elif maker == 'column':
        rgb, alpha, arrival = script.inscription(face('Syuku'), args[0], plate_id, args[1])
    elif maker == 'stamp':
        rgb, alpha, arrival = press.stamp(face('Boku'), args[0], plate_id)
    elif maker == 'seal':
        rgb, alpha, arrival = press.seal(os.path.join(APP, 'app', 'icon.svg'), plate_id)
    elif maker == 'mark':
        rgb, alpha, arrival = getattr(press, args[0])(plate_id, **args[1])
    elif maker == 'painting':
        rgb, alpha = paint.lift(args[0], args[2])
        if args[1] == 'stones':
            arrival, count = paint.stone_by_stone(alpha, plate_id)
            print(f'  {plate_id}: {count} stones found', flush=True)
        elif args[1] == 'outward':
            arrival = paint.outward(alpha, plate_id)
        else:
            arrival = paint.washes_first(alpha, plate_id, **args[1])
    elif maker == 'night':
        alpha, arrival = paint.night_ground(os.path.join(ART24, 'night-edge.png'), plate_id)
    elif maker == 'stars':
        rgb = STAR
        alpha, arrival = paint.stars(os.path.join(ART24, 'stars.png'), plate_id)
    elif maker == 'bleed':
        arrival = paint.bleed(plate_id)
        save_arrival(os.path.join(OUT, f'{plate_id}.arrival.webp'), to_arrival(arrival))
        return plate_id, {'kind': kind, 'ink': None, 'arrival': f'/ink/{plate_id}.arrival.webp', 'w': arrival.shape[1], 'h': arrival.shape[0]}
    h, w = alpha.shape
    assert arrival.shape == (h // 2, w // 2), (plate_id, alpha.shape, arrival.shape)
    save_ink(os.path.join(OUT, f'{plate_id}.webp'), rgb, alpha)
    save_arrival(os.path.join(OUT, f'{plate_id}.arrival.webp'), to_arrival(arrival))
    return plate_id, {'kind': kind, 'ink': f'/ink/{plate_id}.webp', 'arrival': f'/ink/{plate_id}.arrival.webp', 'w': w, 'h': h}


def main():
    """Bake all plates, or only ids starting with the given prefixes, then write the manifest and the review strips."""
    parser = argparse.ArgumentParser()
    parser.add_argument('--only', default='')
    parser.add_argument('--jobs', type=int, default=min(10, os.cpu_count() or 4))
    parser.add_argument('--no-preview', action='store_true')
    options = parser.parse_args()
    every = jobs(strings())
    prefixes = [p for p in options.only.split(',') if p]
    chosen = [j for j in every if not prefixes or any(j[0].startswith(p) for p in prefixes)]
    manifest_path = os.path.join(OUT, 'plates.json')
    known = {}
    if prefixes and os.path.exists(manifest_path):
        known = json.load(open(manifest_path))
    elif os.path.isdir(OUT):
        for name in os.listdir(OUT):
            if name not in ('_test', 'plates.json'):
                target = os.path.join(OUT, name)
                shutil.rmtree(target) if os.path.isdir(target) else os.remove(target)
    os.makedirs(OUT, exist_ok=True)
    with Pool(options.jobs) as pool:
        for plate_id, entry in pool.imap_unordered(make, chosen):
            known[plate_id] = entry
    ordered = {j[0]: known[j[0]] for j in every if j[0] in known}
    with open(manifest_path + '.tmp', 'w') as handle:
        json.dump(ordered, handle, indent=2)
        handle.write('\n')
    os.replace(manifest_path + '.tmp', manifest_path)
    total = sum(os.path.getsize(os.path.join(OUT, n)) for n in os.listdir(OUT) if os.path.isfile(os.path.join(OUT, n)))
    print(f'{len(chosen)} plates baked, {len(ordered)} in plates.json, public/ink is {total / 1e6:.2f} MB')
    import preview

    if any(k.startswith('project-') for k in ordered):
        os.makedirs(preview.BAKE, exist_ok=True)
        focal_path = os.path.join(preview.BAKE, 'focal-points.json')
        existing = json.load(open(focal_path)) if os.path.exists(focal_path) else {}
        with open(focal_path, 'w') as handle:
            json.dump({**preview.focal_points(ordered), **FOCAL_BY_EYE, **existing}, handle, indent=2)
            handle.write('\n')
    if not options.no_preview and not prefixes:
        preview.write_all()
        print(f'review strips written to {preview.REVIEW}')


if __name__ == '__main__':
    np.seterr(all='ignore')
    main()
