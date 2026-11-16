# jordandavila v26 · Nijimi

Standalone Next.js 16 app. White paper, Teodor and Roobert, the sideways eight-panel sheet and the simulated Tanchō koi remain from v24. Japanese lettering, featured paintings, stamps and marks are baked ink plates. English carries all content. The design is in `catalog/version-26/DESIGN.md` at the project root.

## Run and verify

Use pnpm 10.29.3. The shared development server is on http://localhost:3426. Do not start a second server.

```sh
pnpm typecheck
pnpm lint
node scripts/check-cjk.mjs
```

For one isolated production check next to the dev server, use `NEXT_DIST_DIR=.next-check pnpm build`, then delete `.next-check`. Indexing is off unless `INDEX=1`. No Japanese font is loaded by the browser. Teodor and Roobert remain Displaay trial fonts and need purchased web licences before public launch.

## Ink contract

`components/ink/InkStage.tsx` owns one WebGL canvas per page (`lib/ink/README.md` is the reference). `components/sheet/SheetRun.tsx` mounts the contained home stage on the sideways sheet and the fixed stage on phones. `components/ui/KoiHost.tsx` mounts the fixed stage on inner pages.

The stage draws the wash, under-layer plates, the koi and over-layer plates. English and controls stay in the DOM. Every plate has a plain image fallback when WebGL is unavailable or motion is reduced.

`public/ink/plates.json` maps ids to `{ kind, ink, arrival, w, h }`. `components/Plate.tsx` wraps `components/ink/InkPlate.tsx` and warns in development about a missing id.

- `components/jp/KanjiTitle.tsx`: `title` is a key of `ja.titles`, optional `caption` a key of `ja.lines`, `ja.person` or `ja.titles`. The character count picks `--kanji-1` to `--kanji-6`. These tokens are plate widths: a brushed character fills about 83% of its cell, so 600 gives a 55vh character and 344 gives 32vh per character.
- `components/jp/Inscription.tsx`: `plate`, `cell` (design pixels per column, 20 by default, written into `--cell`), `soft`, `reveal`, `delay`, `duration`. A parent can set `--cell-fit` to resize every inscription inside it per breakpoint.
- `components/jp/KanjiNumber.tsx`: `value`, `cell`, `spoken`.
- `components/frame/TallFrame.tsx`: `slug`, optional `href`, `label`. A frame hangs like a scroll: a rod above and below, a hairline at the sides. Hover and keyboard focus never change its size: the vermilion dot lands on the top rod, the rods firm up, the paper takes a faint tone and the project name underlines.
- `content/paintings.ts`: one focal point per project. It works like `object-position` (0 shows the painting's left edge, 1 the right), so the value for a centred subject is larger than the subject's own position. To check a value, crop the painting to 187 by 558 with that rule and look.
- `components/work/BleedMedia.tsx`: a recording or still in a 16:10 box that a `bleed-*` plate reveals.

No Japanese is live text. `scripts/check-cjk.mjs` checks the server-rendered routes. No Japanese sits beside a control: the header's four names are the only labels with a plate under them.

## Layout and units

The fluid canvas is 1440 by 900 for windows at least 64rem wide and 36rem tall. Other windows use the 390 by 844 stacked canvas capped at 640px. `--uw` is one design pixel in width, `--uh` one in height.

Each home panel has a map of design pixels at the top of its component in `components/home/`, exported as CSS variables by `placement.ts` and read in `app/styles/home.css`.

| Panel | Composition |
|---|---|
| Hero | The 55vh character lower right with a pale wash under it, two columns of the standfirst, the name hanging lower and the JD seal under the name. A pale upside-down echo of the character runs off the top edge. Everything is `reveal="load"` and staggered: wash, character, echo, underline, columns, name, seal (about 3.5 s) |
| Introduction | The four-character title at the left edge, the dense block of `long-bio1` beside it in ink, reeds under the block, the cat at the far right |
| Work | Title and its four-character caption, four scrolls, `stamp-passed` under Zacapa's text with a window that lands as the scroll finishes painting |
| Night | See below |
| Own work | Two scrolls |
| What I check | Title, six ticks, the stones, and at the right the six check names as one certificate of columns with `stamp-inspected` over its foot |
| Record | Ridges and the sun above, the timeline below, the title after the last column |
| Contact | The brush circle (`mark-circle-3`) round the whole booking control, the title, a signature of `line-book`, `line-colophon` and the seal, `tex-splatter-b` flush to the sheet's last corner |

`SheetRun.tsx` gives every `enter` plate that rests right of 40% of the viewport when its panel is home a window that ends where it rests (`data-ink-settled`), so nothing is half inked at a panel's rest. A plate with its own `window` prop is left alone.

### The night

`ground-night` floods slowly: `window={[0.96, -1.14]}` on the sideways sheet, `rotate={90}` and `[0.96, -1.54]` on phones (two plates, one shown per layout). `components/home/NightFront.tsx` reads the plate's progress each frame and writes `--night-front` (pixels from the ground's start) on `.night` and the size of the `[data-koi-night]` tone box. Type in the night is a gradient clipped to the text: paper white behind the front, ink ahead of it, each element offset by its own `--o`. So type, the scroll rods and the header flip where the ink has reached. Without JavaScript or the stage, `--night-front` is very large and all type is paper white on the fallback image.

`tex-stars` is turned by -71.3 degrees so the band of haze runs steeply between the two text blocks and its cut ends fall above and below the viewport. On phones it is not turned and its ends fall left and right.

### The koi

`components/home/KoiSpot.tsx` places rest spots in white space only: `x`, `y` in design pixels, optional `phone` as percentages of the panel (no phone spot without it), `size`, `weight`. Readable text carries `data-koi-avoid`: in the markup on the home, in `Label` (`avoid`), `ArrowLink` and `BookButton`, and on inner pages `KoiHost.tsx` marks every text element in `.inner-page` after hydration. Inner-page spots are one-pixel boxes placed in `app/styles/pages.css`.

### Inner pages

Layout lives in `app/styles/pages.css`. Page heads use a title plate or a giant project number with the project's painting as a scroll beside it. Plates in the first screen of an inner page are switched from `enter` to `load` by `KoiHost.tsx`, staggered by height, so a title is written on arrival instead of sitting half inked. `/work` shows the hovered row's painting in a sticky 3:2 preview with the koi's rest spot under it.

## Ownership and verification

The stage owns `lib/ink`, `components/ink`, `lib/koi`, `components/koi`, the ink and koi labs and their CSS. The bake owns `scripts/ink-bake` and `public/ink`. Construction changes must not edit those folders.

Browser verification uses the existing Helium session through agent-browser, never a headless browser. Construction measurements and captures live under `catalog/version-26/review/` in the project root. Measurements establish geometry and semantics, not visual approval. The design lead reviews composition and ink quality with eyes.
