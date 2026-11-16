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

`components/ink/InkStage.tsx` owns one WebGL canvas per page. `components/sheet/SheetRun.tsx` mounts the contained home stage on a sideways sheet and the fixed stage on phones. `components/ui/KoiHost.tsx` mounts the fixed stage on inner pages. Exactly one element supplies `data-koi-space` after hydration.

The stage draws the wash, under-layer plates, the koi and over-layer plates. English and controls stay in the DOM. Every plate has a plain image fallback when WebGL is unavailable or motion is reduced. Media sources stay visible before hydration and whenever the stage is off.

`public/ink/plates.json` maps ids to `{ kind, ink, arrival, w, h }`. The bake owns that manifest and its files. `components/Plate.tsx` delegates to `components/ink/InkPlate.tsx` and calls the development-only missing-id warning in `lib/plates.ts`. It does not alter stage rendering.

- `components/jp/KanjiTitle.tsx`: `title` is a key of `ja.titles`. Optional `caption` is a key of `ja.lines`, `ja.person` or `ja.titles`. The source character count chooses `--kanji-1` through `--kanji-6`. The plate's aspect sets its height.
- `components/jp/Inscription.tsx`: `plate`, `cell` (24 by default), `soft`, optional class and style. Cell sizes are canvas pixels. Multi-column plates use the bake's 134px column pitch to determine column count.
- `components/jp/KanjiNumber.tsx`: `value`, optional `cell` (26 by default), `spoken` and class. The Arabic equivalent remains available to screen readers.
- `components/frame/TallFrame.tsx`: `slug`, optional `href`, `label` and class. Linked frames widen on hover and keyboard focus. Without `href` they are decorative. All frames show project paintings, never recordings.
- `content/paintings.ts`: one focal-point map for the eight featured projects, shared by frames and catalogue previews.
- `components/work/BleedMedia.tsx`: a full-colour recording or still in a 16:10 box, with a ref supplied to an over-layer `bleed-*` plate. Video playback is viewport gated and disabled under reduced motion.

`content/japanese.ts` remains the sole source for the bake. No Japanese strings are rendered as DOM text. `scripts/check-cjk.mjs` checks server-rendered text and accessible attributes on the principal routes, three project pages and a 404. Scripts and styles are excluded from text checks because serialized source data is not rendered content.

## Layout and units

The fluid canvas is 1440×900 for windows at least 64rem wide and 36rem tall. Other windows use the 390×844 stacked canvas capped at 640px. `--uw` is one design pixel in width, `--uh` one in height. Keep the `--uw` property registration in base.css.

Home maps are in `components/home/` and exported as CSS variables by `placement.ts`. Hero, Introduction and Work have maps for their new stamps and textures. Night, OwnWork, Checks, Record and Contact retain their full positioning maps. `app/styles/home.css` contains the existing stacked and sideways compositions. The lead can tune the additions numerically without changing the components.

Hero has one load reveal lasting 1.4 seconds. Its underline is positioned from the emphasized word's DOM rectangle in a layout effect, remeasured after fonts and resizing. All other plate arrivals are scroll-driven by the stage. No GSAP clip, column or title entrances remain in the sheet. The sheet retains scroll travel, progress, anchors and keyboard focus scrolling. English text remains visible.

The night is one `ground-night` plate from x40 to x1832 and 900 design pixels tall, plus one matching invisible header-tone region. The ridge mist video remains above the near-ridge plate. The booking brush circle is relative to the button box, 40 canvas pixels outside each edge on desktop, with a narrower horizontal inset on phones to avoid overflow.

Inner-page layout lives in `app/styles/pages.css`. Page heads use a title key or a giant project number, with a decorative tall painting for featured projects. `/work` uses 3:2 painting previews for featured projects and 16:10 media with bleed maps for other projects. Real project footage and further stills remain on the project pages at full content width.

## Ownership and verification

The stage owns `lib/ink`, `components/ink`, `lib/koi`, `components/koi`, the ink and koi labs and their CSS. The bake owns `scripts/ink-bake` and `public/ink`. Construction changes must not edit those folders.

Browser verification uses the existing Helium session through agent-browser, never a headless browser. Construction measurements and captures live under `catalog/version-26/review/` in the project root. Measurements establish geometry and semantics, not visual approval. The design lead reviews composition and ink quality with eyes.
