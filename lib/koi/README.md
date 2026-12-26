# Koi stage (v24 Red Crown)

One WebGL2 canvas that draws a simulated, painted koi under the page's type. Built 2026-11-15.

**v26:** this canvas is now the ink stage. `KoiStage` is an alias of `components/ink/InkStage.tsx`, the stage also
draws ink plates under and over the koi, and the night comes from a mask painted by a night ground plate when the
page has one (the `[data-koi-night]` boxes below still work on pages without one). Plates, reveals and the night
mask are in `lib/ink/README.md`. Everything below still holds for the koi itself. `/koi-lab` shows its characters
as title plates.

## Path mode (v26, 2026-11-16, the default)

The koi swims one path per page. Scroll moves it along the path, head first. The pointer alone does nothing. A dot
or the lure (right button held on empty paper) draws it off, and it swims back and blends on. `PATH_TUNING.mode`
(`'path'` or `'spots'`, tweak bar "Koi > Path > Mode") switches back to the spots described further down.

| Attribute | On | Meaning |
|---|---|---|
| `data-koi-path` | an element inside `[data-koi-space]` | A point of the path, at the centre of its box. Points join in document order with a centripetal Catmull-Rom curve. The head rides the curve |
| `data-koi-at`, `data-koi-at-phone` | a point | Share of the viewport along the scroll axis where the koi is when it reaches the point. Default: for the first point, where it sits at scroll 0; 0.5 for the last; the others are passed in proportion to the distance between their timed neighbours. Points must be reached in scroll order (development warns and moves later points on) |
| `data-koi-size`, `data-koi-size-phone` | a point | Koi length in vw from this point on (eased along the path). Without it the previous point's size holds. First defaults 30 and 62 |
| `data-koi-unit="box"` | a point | The phone size counts in heights of the point's own box instead of vw, so the koi follows a drawing that is narrower than the window |
| `data-koi-heading`, `data-koi-heading-phone` | the first or last point | Tangent at that end, screen degrees as below. Without it the curve aims at its neighbour |

- **Components.** `components/home/KoiPath.tsx` (`part`) sets the points of one panel or work item. The points are in
  `components/home/koiPoints.ts`, one list for the sideways page (`wide`, design pixels) and one for the stacked page
  (`phone`).
- **Check.** `node lib/koi/tools/check-text.mjs <agent-browser session> <w>x<h>[,...] [--live]` sweeps the open home
  and prints the share of scroll positions with the koi under text smaller than 24px, in passing and at rest, the
  share with the koi out of sight and the tightest bend.
- **Pages without points.** A vertical page builds its path itself: the opening `[data-koi-anchor][data-koi-hold]`
  (head 47% of a length ahead of the anchor, with its heading and size), then a gentle S every viewport down the widest
  free corridor between the `[data-koi-avoid]` boxes, `at` alternating 0.38 and 0.62. Rebuilt when the layout moves.
  A sideways space without points runs the spots.
- **Scroll.** Between points the scroll-mapped place moves linearly in arc length and holds at the ends. The head's
  arc length follows it with a critically damped spring (`follow`), fed the target's smoothed velocity so a steady
  scroll is followed without lag, never faster than `maxSpeed`.
- **Head first.** When the intended motion stays reversed for `reverseHold` above `reverseSpeed` (or backs up
  `reverseBack`), the koi makes a U-turn of `turnRadius` to the side with room and joins the curve again head first.
- **Standby.** Once the scroll is still for `standbyAfter`: calm fins, a slow sway, a drift along the path and back.
  If the body would cover `[data-koi-avoid]` text or leave the view, it glides along the path (never off it, within
  `avoidWindow` viewports) to the nearest clear place. Every `lazyMin` to `lazyMax` s a lazy turnaround, only where
  the loop fits in view clear of text. The body relaxes onto the path at rest.
- **Excursions.** A dot in view, or the lure, hands the koi to the swimmer. Then it swims to a point `rejoinAhead`
  ahead on the path (the way it faces) and blends on over `blendSeconds` once within `rejoinClose` and `rejoinAngle`.
- **Right button.** The browser menu is suppressed only when the press starts on empty paper (the feeding test, and
  not on pictures, text or `[data-koi-avoid]`). Touch has no lure: a long press cannot be held without taking the
  scroll or the text selection.
- **Jumps.** When the scroll-mapped place is more than `jump` viewports from the koi, it stays on the page until out
  of view and re-enters along the path from just outside it.
- **Reduced motion.** A still at the path place for the scroll, moved with the 0.5 s cross-fade once the scroll settles.
- **Frame sync.** The stage runs on GSAP's ticker after ScrollRoot's Lenis tick (registered first), and both read
  `frameClock()` from `lib/scroll.ts`: the frame's timestamp with intervals snapped to whole display refreshes. The
  swimmer integrates the real frame time in equal steps of at most 1/60 s.
- **Debug.** "Koi > Path > Draw the path" (or `__tune.path.debug`): the path, each point with a bar the koi's length
  there, a line to where the point will sit on screen when the koi reaches it, the scroll-mapped place (green ring) and
  the rest station (magenta cross). Development warns when the path bends tighter than `minRadius` body lengths.
- **Testing.** `window.__koi.frame` (`steps`, `tx`, `ty`, `ox`, `oy`, `mode`, `u`), `info.mode`, `info.path`
  (`points`, `total`, `minRadius`, `minRadiusBL`, `monotonic`, `axis`, `auto`), `info.ride`, `info.under`, `info.lure`.

`PATH_TUNING` in `lib/koi/path.ts` holds every number. `lib/koi/ride.ts` is the controller (no DOM).

## Page attributes for spots (v26, 2026-11-16)

The koi rests on spots and stays off text. Everything is set with attributes on page elements. Positions are the
centre of the element's box.

| Attribute | On | Meaning |
|---|---|---|
| `data-koi-anchor` | any element | A rest spot. The middle of the koi's body (47% of its length from the nose) sits on the centre of the box |
| `data-koi-hold` | an anchor | The page's opening spot. The koi goes there first and stays, calm (slow fins, a third of the usual sway, no small shifts, no change of spot), until the visitor has scrolled 8% of the view. Then it is a normal spot. Feeding and darts still work while it holds. Each hold spot holds once per mount. If it is out of view for 1.5 s it is given up |
| `data-koi-size` | an anchor | Length of the koi there, in vw. Default 30 |
| `data-koi-size-phone` | an anchor | The same when `(width >= 64rem) and (height >= 36rem)` is false. Default 62 |
| `data-koi-heading` | an anchor | Degrees the koi faces while it rests there. **0 faces right, 90 faces down, 180 faces left, 270 (or -90) faces up: screen degrees, clockwise.** Without it the koi keeps the heading it arrives with |
| `data-koi-weight` | an anchor | How often the spot is chosen against the others in view. Default 1, 0 is never chosen by itself |
| `data-koi-loiter` | an anchor | Radius in vw the koi's nose may wander from its place. Default 6 (it was 16) |
| `data-koi-avoid` | any element | Text the koi must leave readable: a rectangle. The koi never chooses a rest pose over it and keeps its small shifts out of it. It may swim under it on the way somewhere, at full strength (the dive was removed on Jordan's word: the page outlines the text instead) |
| `data-koi-space`, `data-koi-night`, `data-no-feed` | | As before, below |

How a spot is used:

- **Which spot.** To begin with: a hold spot if the page has one, else the heaviest spot in view (ties: nearest the
  centre). While the page scrolls (12% of the view or more) the spot nearest the centre of the view wins, with the old
  10% stickiness. At rest the koi stays 8 to 16 s (seeded), then swims to another spot in view, picked by weight.
- **The pose.** A spot's own heading is kept within 30 degrees. Without one the koi faces the way it arrives. The
  pose must clear every `data-koi-avoid` box by 6% of the koi's length through 20 degrees either side of its
  heading. If it does not, the pose is turned (free spots) or moved up to 30% of a length away (spots with a heading)
  until it does. If nothing is clear the least bad pose is used, and development builds warn once in the console:
  `koi: no rest pose clear of [data-koi-avoid] text at this anchor`. An anchor whose centre is inside an avoid box
  warns too.
- **The arrival.** The koi swims in along the pose's axis and straightens as it glides, so the tail does not swing
  over text as it settles. When it would, it goes round by the far end of its lane (at most twice). After a dot or
  a dart it comes back the same way. On page load the koi enters from the edge behind the pose when the first spot
  is a hold spot or has a heading, otherwise from the left.
- **Resting.** Nose held on its place, body straight behind it, a slow sway, a short glide ahead every 5 to 9 s and
  a drift back.
- **Reduced motion.** The still sits on a hold spot in view, else on the spot nearest the centre.

`lib/koi/manners.ts` holds all of it without touching the DOM (`MANNERS_TUNING`), `lib/koi/audit.ts` swims it without
drawing. `/koi-lab?audit=1` runs five simulated minutes (seed 26, a dot every 23 s) over the lab's block of small
text and three spots, and prints `koi audit {…}` to the console and to the corner of the page. Measured 2026-11-16:

| Viewport | Resting under text | Gliding to a stop under text | Travelling under text | Resting | Hops |
|---|---|---|---|---|---|
| 1440 × 900 | 0% | 0% | 11.9% of the run | 46% | 13 |
| 390 × 844 | 1.6% (longest 4.9 s) | 0.1% | 27% of the run | 47% | 13 |

The 390 row was 0%, 0% and 17.8% until the page side began marking the lab's notes as `data-koi-avoid` too: with a
note beside the lower spot there is no pose clear through 20 degrees either side, and the koi can lie on the edge
of the text for a few seconds after it arrives.

Resting is the hold on a spot below 0.1 BL/s. Forty other seeds at 1440 × 900, half of them without feeding: 0% resting
and 0% gliding under text in every run, 7% travelling.

`window.__koi` gained `hop(n)` (swim to the nth anchor in the document), `rate` (time scale of the stage, 0 holds the
frame) and `info.spot`, `info.resting`, `info.arrived`, `info.holding`, `info.boxes`.

## Files

| File | Does |
|---|---|
| `components/koi/KoiStage.tsx` | The client component. Mounts `createStage` on its canvas |
| `lib/koi/stage.ts` | Measures the page, steps the swimmer, feeding, pointer, reduced motion, loop control. `STAGE_TUNING` |
| `lib/koi/mesh.ts` | The textured mesh bent along the spine: body strip, tail fan, four hinged fins. `MESH_TUNING` |
| `lib/koi/renderer.ts` | WebGL2: fish, wash buffer, rings and dots, debug lines. `WATER_TUNING` |
| `lib/koi/shaders.ts` | GLSL. The night flip, the ink shading, the wash and the ring strokes live here |
| `lib/koi/sim.ts` | Copy of `builds/_koi/sim.ts` taken 2026-11-15 (source sha1 `c84202968719`), with the changes listed below |
| `lib/koi/manners.ts` | Spots, rest poses clear of text, the approach, hold spots. No DOM. `MANNERS_TUNING` |
| `lib/koi/path.ts` | The path: curve, arc-length table, scroll mapping, sizes, bend check, automatic points. `PATH_TUNING` |
| `lib/koi/ride.ts` | Path mode: the follow, turnarounds, standby, excursions, re-entry. No DOM |
| `lib/koi/audit.ts` | Swims the manners without drawing and measures time under text |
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
- **Anchors.** Rest spots, see "Page attributes" above. Without anchors the middle of the view is the spot. The
  lists are rescanned every 20 frames.
- **Night.** Up to four `[data-koi-night]` boxes, read every frame. `data-koi-night-feather` in vw (default 5): the
  flip line wanders about ±0.17 of it around the box edge and blends over 0.14 of it.
- **Avoid.** `[data-koi-avoid]` boxes are rectangles of text, see "Page attributes" above. They no longer steer the koi while it travels.
- **Feeding.** A `click` on the document whose target is not inside
  `a, button, input, select, textarea, label, summary, video, [data-no-feed]`, with no text selected, inside the
  canvas rectangle. Five dots at most (a sixth replaces the oldest), 12 s each. The first dot of a session drops by
  itself 1.5 s after the koi first settles (`sessionStorage` key `koi:first-dot`).
- **Pointer.** Mouse and pen only, and only when `(hover: hover) and (pointer: fine)`.
- **Reduced motion.** A still pose at the spot (a hold spot in view, else the nearest), taken from the engine swum
  with `calm: true` and frozen mid-curve. A change of anchor cross-fades two stills in 0.5 s. No dots, wash, rings or pointer.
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

Run from `builds/version-26`:

```sh
node lib/koi/tools/measure-rig.mjs ../../archive/catalog/version-24/art/koi/koi-rig-d.png 24   # row extents, to author rigs.mjs
node lib/koi/tools/prep-texture.mjs koi-d                                             # textures and rig.gen.json
```

`rigs.mjs` holds what was read from the painting `archive/catalog/version-24/art/koi/koi-rig-d.png` (prompt beside it):
spine x 510, nose y 14, tail y 1535, the body half-width profile, the tail cut at s 0.672, the fin apexes and ray
ranges. A new painting needs a new entry there. Nothing else changes.

## Tuning values

| Where | Value | Meaning |
|---|---|---|
| manners | `disc` 0.06 BL | Arrival disc while travelling |
| manners | `bodyAt` 0.47, `pad` 0.06 BL, `sway` 0.34 rad | Where the body sits on a spot, and the clearance and heading tolerance a rest pose needs |
| manners | `lane` 2 BL, `follow` 0.6 BL, `aside` 0.3 BL | The approach: length of the lane behind a pose, the look-ahead along its axis, and how far off the axis sends the koi round |
| manners | `dwellMin` 8 s, `dwellMax` 16 s, `shiftMin` 5 s, `shiftMax` 9 s | Stay at a spot, and time between small shifts |
| manners | `holdScroll` 0.08, `holdWait` 1.5 s | Scroll that releases a hold spot, and how long it may be out of view |
| stage | `leadSeconds` 0.22, `leadVw` 9.6 | The target leads a moving page by velocity × seconds, capped in vw |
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
differs in these places:

1. An `eslint-disable prefer-const` line at the top.
2. `setLength` scales the chain and points about the head. The shared version straightens the body, and the stage
   calls it every frame while a size eases, which froze the fish straight for a second.
3. Seek speed is multiplied by `0.35 + 0.65 × max(0, cos(angle to the pellet))`. A dot behind the koi now makes it
   turn before it accelerates. Over 64 pellets placed around a resting fish, the shared engine left 6 uneaten after
   15 s and took up to 5.4 s. This one eats all that are inside the view, in 3.1 s at most.
4. `KoiInput.rest` (`{ heading, hold, calm }`): a new branch before the idle one. The koi creeps up to the target,
   slips sideways and backwards onto it (at most 0.028 BL/s), faces `heading` with a slow sway and may pivot at 0.1 to
   0.3 rad/s. `hold` replaces the fixed 0.6 BL beyond which it starts travelling again. `calm` slows the fins, the sway
   and the tail. `KoiState.resting` says the branch is active.
5. `KoiInput.straighten` (0 to 1): while travelling, and always while resting, the body keeps its own shape and
   relaxes toward the head's heading instead of trailing like a rope. The stage turns it on for the last 1.6 BL of
   an approach.
6. View margins and obstacles no longer steer a resting koi. The stage passes no obstacles any more.
7. Each frame is integrated in equal steps of at most 1/60 s that add up to the real frame time (it was fixed
   1/120 s steps with the remainder carried, so frames advanced 0 or 2 steps).
8. `KoiInput.drive` (`x`, `y`, `heading`, `speed`, `calm`, optional `guide` and `pull`): the head is placed by the
   caller and the body, wave, fins and beats follow. `KoiState.mode` gains `'ride'` and `KoiState.steps` counts steps.
9. `KoiInput.cap` caps the travel speed (BL/s), for the lure.
