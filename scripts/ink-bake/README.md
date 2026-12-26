# Ink bake

Every Japanese mark, painting and texture on v26 is an ink plate. This folder bakes all of them.

```sh
pnpm ink                                  # everything, from scratch, plus the review strips and the smaller copies
pnpm ink:sizes                            # only the smaller copies, the hashes and the browser's manifest
python3 scripts/ink-bake/bake.py --only title-koi,mark-   # only ids with these prefixes, manifest merged
python3 scripts/ink-bake/preview.py title-work            # a five-step progress strip for one plate
```

Needs Python 3 with numpy, Pillow and fontTools, and node 24 (it imports `content/japanese.ts` directly). The bake is
seeded by plate id, so two runs give identical files. A full run deletes everything in `public/ink` except `_test/`.

Run `pnpm ink:sizes` after a run with `--only`. It makes the copies of plates that changed and leaves the others alone.

## Output

`public/ink/plates.json` maps an id to `{ kind, ink, arrival, w, h, v, widths, arrivals }`.

- `ink`: `/ink/<id>.webp`, RGBA with straight alpha, `w` by `h` pixels. Colour is the ink's colour, alpha its
  density. Transparent pixels keep the ink colour (`exact`), so linear filtering does not fringe.
- `arrival`: `/ink/<id>.arrival.webp`, lossless grey (it decodes as RGB with equal channels), half of `w` and `h`.
  0 arrives first. Ink never has a value above 250, so a front up to 0.02 wide still shows everything at progress 1.
  Paper pixels carry the arrival of the ink nearest to them, so there is no cliff at an ink edge.
- `bleed-*` plates have `ink: null`. Their arrival map is the full 1024 by 640.

- `v`: a hash of the plate's files and of the copies' recipe. Every address carries it as `?v=`, so `/ink/*` can be
  cached for a year.
- `widths`, `arrivals`: the widths the ink and the arrival map also exist at, `/ink/<id>.<width>.webp` and
  `/ink/<id>.arrival.<width>.webp`.

`variants.mjs` makes the copies with `sharp` from the full-size files, which stay as they are. The widths come from
`INK_WIDTHS` in `lib/ink/sizes.ts`: 48, 96, 192, 384, 768 and 1152, each only when it saves at least a sixth. Copies are
lossy with an alpha quality of 78 or more, because below 70 the encoder keeps only 16 steps of density and washes show
bands. Arrival maps of writing stay lossless. It also writes `lib/ink/plates.gen.ts`, the short manifest the browser
gets: an id, a size and a hash per plate. `lib/ink/sizes.ts` rebuilds the rest from the id.

| Ids | Kind | Source | Size |
|---|---|---|---|
| `title-<key>` (14), `num-1` to `num-24` | `kanji` | `ja.titles`, `kanjiNumber`, Yuji Boku | one column, 768 px cells (see below) |
| `line-<key>` (14), `check-E1` to `-E6`, `long-bio1`, `long-bio2`, `long-highlight-1` to `-4` | `inscription` | `ja.person`, `ja.lines`, `ja.checks`, `ja.long`, Yuji Syuku | 96 px cells, 134 px column pitch |
| `stamp-passed`, `-inspected`, `-done`, `-finalProof`, `-firstProof`, `stamp-seal` | `stamp` | `ja.poster`, `app/icon.svg` | 220 px cells |
| `mark-circle-1` to `-3`, `mark-tick-1` to `-3`, `mark-underline-1`, `-2` | `stamp` | procedural | see `MARKS` in `bake.py` |
| `mark-enso` | `stamp` | procedural (`press.enso`): the preloader's ensō in black ink, one clockwise stroke from nine o'clock and back with a gap there, dry at the end | 1024 by 1024 |
| `paint-cat`, `-stones`, `-ridge-far`, `-ridge-near`, `-reeds`, `-crane` | `painting` | `archive/catalog/version-24/art` | source size |
| `project-<slug>` (8) | `painting` | `catalog/version-26/art/projects` | 1536 by 1024 |
| `tex-splatter-a` to `-c`, `tex-wash-a`, `-b`, `tex-stars` | `texture` | `catalog/version-26/art/texture`, `archive/catalog/version-24/art/stars.png` | 1536 by 1024 |
| `ground-night` | `ground` | `archive/catalog/version-24/art/night-edge.png` | 2048 by 1024 |
| `bleed-1` to `-4` | `bleed` | procedural | 1024 by 640 |

A title column is capped at 4096 px tall, so `title-contact` uses 682 px cells and `title-notFound` 372 px cells.

## Files

- `strings.mjs` prints every string the bake needs as JSON. It is the only place Japanese enters, and none is typed.
- `glyphs.py` reads outlines with fontTools, applies the `vert` substitutions and rasterises with nonzero winding.
- `brush.py` makes giant characters: signed distance for weight and edge tooth, a stroke direction field, traces along
  it for stroke ends and streak noise, dry breaks, density, bleed, stray drops, and the written arrival.
- `script.py` sets inscriptions: vertical layout, sideways Latin, hanging 、 and 。, a brush that pales and is re-dipped.
- `press.py` makes stamps, the seal and the brush marks.
- `paint.py` lifts paintings off white and orders them; also the night ground, stars and bleed maps.
- `preview.py` writes the review strips to `catalog/version-26/review/bake-*.png`.
- `variants.mjs` makes the smaller copies, the hashes and the browser's manifest.
- `bake.py` lists the plates, bakes them in parallel and writes the manifest and
  `catalog/version-26/art/bake/focal-points.json`.

## Arrival, by kind

- Giant characters: characters in reading order; inside a character its parts go left before right and top before
  bottom, and each part is inked along its strokes from its top-left point. Body 0 to 0.82 of the character's slot,
  bleed 0.80 to 0.95, stray drops 0.93 to 1.
- Inscriptions: one character after another, top to bottom, columns right to left.
- Stamps and the seal: outward from the point of hardest contact, firm patches before faint ones.
- Brush marks: along the stroke.
- Paintings: pale washes before dark accents, swept one way (`PAINTINGS`, `PROJECTS` in `bake.py`). The stones go
  ground shadow first, then stone by stone from the bottom. Splatter goes outward from its densest point.
- Night ground: a ragged front from the left edge to the right, with a few seeds ahead of it.
- Stars: each star at a random moment, the haze in soft patches.
