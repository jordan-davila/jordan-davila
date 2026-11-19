# Ink stage (v26 Nijimi)

The koi's canvas now draws everything that arrives as ink: baked plates, the night, footage. Built 2026-11-15.
Read this to place plates. You do not need the shaders.

## Files

| File | Does |
|---|---|
| `components/ink/InkStage.tsx` | The canvas. `KoiStage` is the same component under its old name |
| `components/ink/InkPlate.tsx` | One plate: an empty box with data attributes, plus the fallback image |
| `components/ink/InkMedia.tsx` | Client helper that hands a plate's `<video>` or `<img>` to the stage |
| `lib/ink/manifest.ts` | Reads `public/ink/plates.json` (optional `require`: a missing file gives no plates, not a failed route) |
| `lib/ink/plates.ts` | Finds the boxes, measures them, runs each reveal, loads textures, draws the two layers and the night mask |
| `lib/ink/shaders.ts` | The reveal |
| `lib/ink/tuning.ts` | `INK_TUNING`: the enter window, timings, and one row per kind |
| `lib/ink/preload.ts` | What the preloader and the stage share: phase, hold, the dot, the stage's loading counts, the bite callback |
| `components/preloader/Preloader.tsx`, `script.ts` | The preloader and the inline script for `<head>`. Styles in `app/styles/preloader.css` |
| `lib/ink/tools/make_test_plates.py` | Writes stand-in plates to `public/ink/_test/` (not used once the bake exists) |
| `lib/koi/*` | The koi, unchanged in behaviour. The renderer gained the night mask, the stage calls the plate layer |
| `app/ink-lab/` | `/ink-lab` and `/ink-lab/strip` |
| `app/styles/ink.css` | Plate box, fallback image, debug overlay, lab |

## Stage

`import { InkStage } from '@/components/ink/InkStage'` (or `KoiStage` from its old path).

| Prop | Meaning |
|---|---|
| `mode` | `'fixed'` (default, fills the viewport) or `'contained'` (fills the caller's box) |
| `className` | Set the z-index here |
| `lead` | Wins when several stages are mounted (one stage runs per page, as before) |
| `debug` | Koi debug lines, and every plate box is outlined and labelled with id, reveal and progress |
| `pin` | A number holds every reveal at that progress (`reveal="none"` excepted). `null` releases |

`[data-koi-space]`, `[data-koi-anchor]`, `[data-koi-avoid]`, `[data-no-feed]`, feeding, pointer and reduced motion work
as in `lib/koi/README.md`. Draw order: night mask (off screen), wash, `under` plates, rings and dots, the koi, `over`
plates. Plates draw in document order inside their layer, so put the night ground first.

`<html data-ink="on">` while the stage runs, `"off"` when it cannot (no WebGL2, a lost context that does not come
back, `?ink=off` or `?koi=off`). `data-koi` follows as before.

## Plate

`import { InkPlate } from '@/components/ink/InkPlate'`. No hooks, so it renders in server and client components.

| Prop | Meaning |
|---|---|
| `plate` | Id in `plates.json`. An unknown id renders nothing and warns in development |
| `layer` | `'over'` (default) or `'under'` the koi |
| `reveal` | `'enter'` (default), `'load'`, `'manual'`, `'none'` |
| `progress` | For `manual`. Without it the stage reads `--ink-progress` from the element's computed style (it inherits, so GSAP can scrub it on a parent). Neither set: inked |
| `window` | For `enter`: `[from, to]` in shares of the viewport along the scroll axis. Default `[0.92, 0.45]`. Values below 0 are allowed and are how a plate wider than the viewport is flooded slowly |
| `delay`, `duration` | For `load`, in seconds. Default 0 and 1.4. Use `delay` to stagger a hero |
| `fit`, `focus` | `'contain'` (default) or `'cover'`, with a focal point `[x, y]` in 0..1. `cover` plates get a slightly uneven edge (about 1 px) so a frame is not ruler straight |
| `tone` | `'ink'` (default), `'soft'` (14% density), `'vermilion'` (recoloured #F73C3C) |
| `flip` | `'x'`, `'y'` or `'xy'` |
| `rotate` | Degrees. A multiple of 90 turns the plate inside the box (the box is the footprint: this is how the 2:1 night ground becomes a vertical band on phones). Any other angle turns the plate about the box centre and may draw outside the box |
| `night` | Marks a ground plate as the night |
| `media` | Ref to a `<video>` or `<img>` for `bleed` plates |
| `alt` | With `alt` the box is `role="img"`. Without it `aria-hidden` |
| `className`, `style` | Size and place the box. `aspect-ratio` defaults to the plate's. Give one dimension, or both and set `style={{ aspectRatio: 'auto' }}` |

It renders `<span class="ink-plate" data-ink-plate=… data-ink-*>` (display block, position relative) with an
`<img class="ink-plate__img">` inside. The stage reads only the data attributes, so the box can sit anywhere in the
DOM. Its z-index does not matter: `layer` decides.

The stage writes `data-ink-state="blank|wet|inked"` on the box when the state changes. Use it for the 300 ms text
entrance: `.block:has([data-ink-state='blank']) .copy { opacity: 0 }`.

### Reveals

- **enter.** Progress follows the box's leading edge (left edge on the sideways home, top edge on vertical pages)
  from `from` to `to`. The axis is sideways when the space is wider than 1.2 canvases and shorter than 1.5, else
  vertical. `data-ink-axis="x|y"` on an ancestor overrides it. A plate that can never reach `to` because the page
  ends first still finishes: its window is moved so it ends at the end of the scroll.
- **load.** Starts when the plate is on screen and its files are in. Runs once.
- Progress is eased toward its target (90 ms for characters, 140 ms paintings, 260 ms grounds), so wheel steps do
  not strobe. The wet look (paler, bluer ink behind the front) is strongest while progress moves and dries 0.75 s
  after it stops. At progress 1 the plate is exactly the baked file.
- Reduced motion: every plate at 1, no easing, the koi still.

### Night

A plate with `kind: ground` and the `night` prop is drawn into a mask first. Where the mask has ink the koi, the wash,
rings and all other plates turn paper white (#F4F4F2): dark ink flips and keeps its greys, light ink (the stars)
and colour (vermilion, footage) stay. When a page has a night plate the `[data-koi-night]` boxes are ignored by the
canvas. Keep them only for the DOM tone switch and the fallback.

The night ground is 2:1 with a brushed edge on both ends and its arrival runs left to right. With the default window
the flood front outruns the scroll and is never seen. The lab uses `window={[0.96, -1.8]}` on a 190vw × 100svh box
(`fit="cover"`, `focus={[0, 0.5]}`): the front then trails from the right edge of the viewport to about a third of
the way in while the night passes, and lands on the baked right edge. On phones: `rotate={90}`, a 100vw × 230svh box,
`window={[0.96, -2.2]}`. Type inside the night is on paper until the front has passed it: place it accordingly or
shorten the window.

### Footage and stills

```tsx
<div style={{ position: 'relative', aspectRatio: '16 / 10' }}>
  <video ref={film} data-ink-media="" … />
  <InkPlate plate="bleed-1" media={film} fit="cover" style={{ position: 'absolute', inset: 0, aspectRatio: 'auto' }} />
</div>
```

The arrival map is stretched over the box, the media covers it (with `focus`). The DOM media keeps playing and keeps
its place for assistive tech. The stage sets `data-ink-media` on it and CSS takes it to `opacity: 0` while the stage
is on. Put `data-ink-media=""` in the markup yourself to avoid one frame of the bare video before hydration. Frames
are uploaded only while the plate is on screen and the video is playing (measured: 0 per second off screen or
paused, 29 per second for the 30 fps clip). Until a video has a frame its `poster` stands in. Media must be same
origin.

## Preloader ("the first drop")

First page of a session only (`sessionStorage` key `nijimi:preloaded`), not with reduced motion, not without
JavaScript, not on the lab routes. `?preload=1` forces it, `?preload=0` skips it. The inline script in `<head>` sets
`<html data-preload="run">` before the first paint, or `"plain"` when the browser has no WebGL2.

- **run.** Everything in `<body>` but the stage's canvas is `visibility: hidden` and `inert`, `<body aria-busy>`, a
  visually hidden "Loading" status, wheel, touch and scroll keys are swallowed. The stage holds every plate at 0
  (`preload.hold`) except plates inside `[data-ink-preload]`, and no `load` reveal starts. The two lines are DOM,
  everything else is ink: the dot is a fed dot that does not expire, the ensō is the plate `mark-enso` with
  `reveal="manual"`, driven through `data-ink-progress`.
- **Progress** is real: fonts 15%, the koi's textures 25%, the files of the plates on screen 60%. The brush follows
  it, eased, and never draws the whole circle in less than about a second (`PRELOAD_TUNING.draw`). At 3.1 s loading
  is treated as done.
- **The koi** is not created while the phase is `load`. When everything is in (and not before 0.5 s) the phase turns
  `koi`: it enters from the left at 1.1 BL/s and seeks the dot with the feeding behaviour. Its bite calls
  `preload.onBite`.
- **release** (the bite, or 3.4 s after the koi set off, or 5 s whatever happened): `data-preload="release"`, the hold
  ends, `load` reveals start now, plates already in view ink over at least 1.1 s (`releaseSeconds`), the ensō soaks
  away over 0.6 s (`data-ink-soak` 0 to 1 on the plate, a blur, a paling and a blotted dissolve in the shader), the
  two lines fade in 0.32 s and every element beside the canvas fades in over 0.75 s. Focus goes back to the document.
  The koi's manners are reset, so it leaves for the page's hold spot, or the heaviest spot in view. The attribute is
  removed 1.1 s later.
- **plain** (no WebGL2): CSS only. The two lines show and go and the page fades in, inside 0.9 s.
- If the stage turns off or never draws within 2.5 s, the page is released at once. If the page's scripts never run,
  the head script removes the attribute after 8 s.
- Review: `window.__preloader` (`t`, `shown`, `real`, `phase`, `marks` in ms since navigation). `?prestop=dot,30,70,koi,bite,hero,t2.4`
  holds the frame at each moment in turn until `__preloader.go()`.

Measured 2026-11-15 at 1440 × 900 with a warm cache, in ms from navigation: preloader starts 178, dot lands 308,
everything loaded 891, koi sets off 891, ensō complete 1926, bite and release 2643, attribute removed 3744.

## Without the stage

- The fallback image is the default state. It waits 2.5 s hidden (so a plate never shows inked and then blank while
  the stage starts), shows at once under `html[data-ink='off']` and under `@media (scripting: none)`, and is removed
  under `html[data-ink='on']`.
- `soft`, `flip`, `rotate`, `fit`, `focus` and `vermilion` are matched in CSS.
- Plates that sit on the night need `className="ink-on-night"` (on the plate or an ancestor): it inverts their
  fallback image. On the canvas the flip is automatic.
- Bleed plates have no image: the DOM media shows.

## Loading and measuring

- Textures load when a box is on screen or within 0.4 viewports, and ahead of time within 1.5 viewports while the GPU
  budget has room; they are released beyond 2.6 viewports at once, also during a fling. Shared by url. Ink files longer
  than 4096 px (2048 on small screens) are downsized on decode.
- **GPU budget** (`INK_GPU` in `lib/ink/plates.ts`): 160 MB desktop, 80 MB phone, counting every plate texture with
  its mip levels, media frames, the koi's textures, the wash and night targets and the drawing buffer. Over it, plates
  off screen give their textures back, least recently seen first (never one on screen). Four decodes at a time and at
  most 12 MB of uploads a frame, nearest first, so a fling queues work. Characters and the night ground (one ink
  colour) upload as one channel, inscriptions (grey with a fixed tint) as two; the shader rebuilds the same RGBA
  (measured: at most 2/255 apart from the RGBA upload). The koi's drawing buffer never exceeds the window by more than
  a quarter, and the stage skips any frame whose canvas is laid out more than 1.5 times the window.
- `window.__ink.bytes`: `total`, `plates`, `media`, `koi`, `targets`, `canvas`, `decoded` (CPU, waiting to upload),
  `peak`, `budget`, `evictions`, `textures`. `__ink.reload()` drops every plate texture so they load again.
- A box is measured relative to the space. Until it has kept its place through three moves of the space it is
  measured every frame (a plate in a fixed header never proves it and stays followed). After that it is cached and
  re-measured on resize, on a DOM change that adds, removes or re-describes a plate, when its size changes
  (`ResizeObserver`), during a CSS transition or animation on it or an ancestor, and by a rolling check of three
  boxes per frame.
- The stage's plate layer also has `screen()`: how many plates are on screen and how many have their files (the preloader's progress).
- `window.__ink`: `pin(p | null)`, `plates` (id, kind, reveal, progress, target, wet, visible, ready, box),
  `textures`, `uploads`. `window.__koi.perf.ms` is script time per frame for the whole stage.

## Tuning

`INK_TUNING.kinds` in `lib/ink/tuning.ts`, in arrival units (the whole map is 1):

| Value | Meaning |
|---|---|
| `soft` | Half width of the front. Characters 0.012, paintings 0.085, ground 0.045 |
| `ragged` | How far paper noise pushes the front. `blot`, `fibre`, `tooth` are its three scales |
| `pool` | Extra density in the band just behind the front |
| `fresh`, `dry` | How pale fresh ink is, and how far behind the front it has dried |
| `halo`, `haloReach` | Water ahead of the pigment. 0 on characters and stamps |
| `blur` | Mip blur on fresh ink, which sharpens as it dries (paintings) |
| `mapBlur` | Mip blur on the arrival map, so a busy map gives a wet front and not a speckled one |
| `ease` | Seconds constant of the progress smoothing |

## Lab

- `/ink-lab`: sideways track (stacked under 64rem). `?p=0.5` pins every reveal, `?debug=1`, `?hud=0`, `?stress=1`
  (ten more plates beside the footage), `?ink=off`.
- `/ink-lab/strip?plate=<id>`: one plate at 0.2 to 1. `?at=0.3,0.6`, `?film=1` (the recording through a bleed
  plate), `?cover=1`.
