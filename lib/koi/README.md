# Koi stage (v24 Red Crown)

One WebGL2 canvas that draws a simulated, painted koi under the page's type. Built 2026-11-15.

**v26:** this canvas is now the ink stage. `KoiStage` is an alias of `components/ink/InkStage.tsx`, the stage also
draws ink plates under and over the koi, and the night comes from a mask painted by a night ground plate when the
page has one (the `[data-koi-night]` boxes below still work on pages without one). Plates, reveals and the night
mask are in `lib/ink/README.md`. Everything below still holds for the koi itself. `/koi-lab` shows its characters
as title plates.

## Files

| File | Does |
|---|---|
| `components/koi/KoiStage.tsx` | The client component. Mounts `createStage` on its canvas |
| `lib/koi/stage.ts` | Measures the page, steps the swimmer, feeding, pointer, reduced motion, loop control. `STAGE_TUNING` |
| `lib/koi/mesh.ts` | The textured mesh bent along the spine: body strip, tail fan, four hinged fins. `MESH_TUNING` |
| `lib/koi/renderer.ts` | WebGL2: fish, wash buffer, rings and dots, debug lines. `WATER_TUNING` |
| `lib/koi/shaders.ts` | GLSL. The night flip, the ink shading, the wash and the ring strokes live here |
| `lib/koi/sim.ts` | Copy of `builds/_koi/sim.ts` taken 2026-11-15 (source sha1 `c84202968719`), with three changes listed below |
| `lib/koi/rig.ts`, `rig.gen.json` | The rig measurements the mesh and renderer read. The JSON is generated |
| `lib/koi/tools/` | `measure-rig.mjs`, `rigs.mjs` (authored measurements), `prep-texture.mjs` |
| `app/koi-lab/` | `/koi-lab` (sideways track) and `/koi-lab/tall` (vertical page). `?debug=1`, `?hud=0`, `?koi=off` |
| `app/styles/koi.css` | The `[data-koi='off']` rule and the lab's styles |

## Contract with the page, as built

- `import { KoiStage } from '@/components/koi/KoiStage'`. Props: `mode` (`"fixed"` default, or `"contained"`),
  `className` (set the z-index here), `debug`, `lead`.
- It renders one `<canvas aria-hidden="true" class="koi-stage koi-stage--fixed|--contained">`. Position, inset, size
  and `pointer-events: none` are inline styles so page CSS cannot unseat them. Fixed is `inset: 0; height: 100lvh`,
  contained is `position: absolute; inset: 0; height: 100%`.
- **One koi per page.** If several stages are mounted, only one runs: the one with `lead`, else a contained one, else
  the first in the document. The others clear and idle without loading textures. (`components/ui/KoiHost.tsx` mounts
  a fixed stage on every route but `/`, so a page that mounts its own contained stage simply wins.)
- **Space.** Walking up from the canvas, the first ancestor that is, or contains, a `[data-koi-space]` element gives
  the space. So a track marked inside the sticky sheet wins over `<main data-koi-space>`. Without any, the document
  is the space. Simulation coordinates are pixels from that element's top-left corner, read from
  `getBoundingClientRect` every frame (transforms included).
- **Anchors.** `[data-koi-anchor]`, centre of the box. `data-koi-size` (vw, default 30), `data-koi-size-phone`
  (default 62, used when `(width >= 64rem) and (height >= 36rem)` is false), `data-koi-loiter` (vw, default 16).
  The target is the anchor nearest the canvas centre. Another anchor must be 10% nearer before the koi leaves.
  Without anchors the target is the canvas centre. The lists are rescanned every 20 frames.
- **Night.** Up to four `[data-koi-night]` boxes, read every frame. `data-koi-night-feather` in vw (default 5): the
  flip line wanders about ±0.17 of it around the box edge and blends over 0.14 of it.
- **Avoid.** `[data-koi-avoid]` boxes become circles. A long box becomes a row of up to six circles.
- **Feeding.** A `click` on the document whose target is not inside
  `a, button, input, select, textarea, label, summary, video, [data-no-feed]`, with no text selected, inside the
  canvas rectangle. Five dots at most (a sixth replaces the oldest), 12 s each. The first dot of a session drops by
  itself 1.5 s after the koi first settles (`sessionStorage` key `koi:first-dot`).
- **Pointer.** Mouse and pen only, and only when `(hover: hover) and (pointer: fine)`.
- **Reduced motion.** A still pose at the target anchor, taken from the engine swum with `calm: true` and frozen
  mid-curve. A change of anchor cross-fades two stills in 0.5 s. No dots, wash, rings or pointer.
- **No WebGL2, a shader failure, a texture that fails to load, or a context not restored in 4 s:**
  `<html data-koi="off">` and a hidden canvas. A live stage sets `data-koi="on"`. `?koi=off` forces the off path.
  `public/art/koi/koi-d-still.webp` is a straight cut-out of the fish (nose up) for the page's fallback image.
- **Loop.** Paused while the tab is hidden or the canvas is off screen. Device pixel ratio capped at 2.
- **Testing.** `window.__koi = { feed(clientX, clientY), state, perf, info, afterFrame }`. `perf.ms` is script time
  per frame (moving average), `afterFrame(canvas)` runs while the drawing buffer still holds the frame.

## What the page must do

- Stack three layers inside the sticky sheet: things under the koi (night ground, paintings), the canvas, things
  over it (type, frames). A transformed track is a stacking context, so the under and over layers are two tracks
  moved by the same transform, with `[data-koi-space]` on one of them. `app/koi-lab/KoiLab.tsx` shows it.
- Align each `[data-koi-night]` box with the visible edge of its ink flood. Near the flip line the paper fill under
  the fish steps back to 25%, so a brushed edge that is off by a few pixels does not show a box.
- Put `data-no-feed` on anything that should not take a dot (frames, the progress line).

## Rendering

- **Texture.** `<id>.webp` and `<id>@2x.webp` are premultiplied RGBA: alpha is ink density plus crown, RGB holds only
  the crown's vermilion. The shader reads crown = R / 0.969 and ink = A − crown, so the ink colour can flip while the
  crown stays red. `<id>-mask.png`: R = paper fill under the fish (1 on the body, 0.5 on fins and tail), G = body
  ownership (body, barbels and tail 1, pectoral and pelvic fins 0), B = 1 ahead of the line between pectoral and
  pelvic fins. The 2x file is used when the larger viewport side times the pixel ratio is at least 1800.
- **Mesh.** Body strip: 46 rows × 15 columns from the nose to `tailCut`. Tail fan: 16 more rows where every column
  becomes a ray, and each ray is the spine's tail turned by its own angle, so the fan cannot fold. Fins: four fans of
  11 rays × 11 steps from an apex inside the body, drawn before the body. Near the root a fin stays as painted,
  further out it folds toward its pivot ray, and the tips lag the roots.
- **Stiffness.** The engine's chain follows its head like a rope and coils in slow tight turns. `stiffen()` scales
  the chain's bend down once the whole-body bend passes `bendFree` (1.0 rad), never beyond `bendMax` (1.9 rad),
  keeps the nose where the engine put it, takes the body's direction from 30% along the spine, and replays the tail
  wave on top.
- **Order per frame.** Wash, rings and dots, fish. All three flip in the night.

## Texture prep

Run from `builds/version-24`:

```sh
node lib/koi/tools/measure-rig.mjs ../../catalog/version-24/art/koi/koi-rig-d.png 24   # row extents, to author rigs.mjs
node lib/koi/tools/prep-texture.mjs koi-d                                             # textures and rig.gen.json
```

`rigs.mjs` holds what was read from the painting `catalog/version-24/art/koi/koi-rig-d.png` (prompt beside it):
spine x 510, nose y 14, tail y 1535, the body half-width profile, the tail cut at s 0.672, the fin apexes and ray
ranges. A new painting needs a new entry there. Nothing else changes.

## Tuning values

| Where | Value | Meaning |
|---|---|---|
| stage | `travelDisc` 0.4 | Arrival disc while travelling, as a share of the loiter radius, so the koi stops inside it |
| stage | `leadSeconds` 0.22, `leadMax` 0.6 | The target leads a moving page by velocity × seconds, capped at a share of the loiter radius |
| stage | `anchorHysteresis` 0.9 | Stickiness of the current anchor |
| stage | `sizeEase` 0.3 s | Time constant of a size change |
| stage | `sinkScale` 0.035, `sinkLight` 0.12, 0.75 to 1.7 BL/s | Smaller and paler at speed |
| stage | `washRadius` 0.026, `washVeilRadius` 0.12, `washStrength` 0.6, `washVeil` 0.6, 0.1 to 0.75 BL/s | Tail stamps: two streaks and a broad veil, faded in by tail speed |
| stage | `beatGapSlow` 2.4 s, `beatGapFast` 0.5 s, `beatMin` 0.24 | How often a tail beat draws a ring |
| stage | `dotRadius` 0.0125 BL (4.5 to 9 px), `pelletLife` 12 s, `pelletMax` 5 | Feed dots |
| mesh | `bendFree` 1.0, `bendMax` 1.9, `bendPivot` 0.3 | Body stiffness |
| mesh | `pectoralTuck` 0.14, `pelvicTuck` 0.46, `finShut` 0.05, `finOpen` 0.85 | Fin fold, and the engine fin angles that read as shut and open |
| mesh | `rootFrom` 0.03, `rootTo` 0.1 BL | Fin root zone that stays as painted |
| mesh | `tipLag` 0.24 s, `pelvicLag` 0.5 s, `steerFin` 0.22 | Tips behind roots, pelvics behind pectorals, inside fin opens in a turn |
| mesh | `tailHz` 1.5, `tailDamping` 0.5, `tailGain` 0.55, `tailMax` 0.55 | Tail follow-through spring |
| mesh | `spreadOut` 0.34, `spreadIn` 0.12 | Tail fan on the outside and inside of a turn |
| mesh | `finRipple` 0.05, `tailRipple` 0.035 rad | Ambient undulation |
| water | `scale` 0.25, `fade` 1.25 s, `spread` 0.22 | Wash buffer size, fade and diffusion |

## Changes to the engine copy

`builds/_koi/sim.ts` was unchanged between the first copy and the end of the build (same sha1). `lib/koi/sim.ts`
differs in three places:

1. An `eslint-disable prefer-const` line at the top.
2. `setLength` scales the chain and points about the head. The shared version straightens the body, and the stage
   calls it every frame while a size eases, which froze the fish straight for a second.
3. Seek speed is multiplied by `0.35 + 0.65 × max(0, cos(angle to the pellet))`. A dot behind the koi now makes it
   turn before it accelerates. Over 64 pellets placed around a resting fish, the shared engine left 6 uneaten after
   15 s and took up to 5.4 s. This one eats all that are inside the view, in 3.1 s at most.
