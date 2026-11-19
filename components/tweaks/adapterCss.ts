/** Portfolio-only controls and responsive adaptations around MAOF's unchanged panel tokens. */
export const ADAPTER_CSS = `
:host { color-scheme: dark; text-align: left; word-spacing: normal; font-weight: 400; }
::selection { background: var(--y); color: var(--k); }
input, textarea { caret-color: var(--y); }
button svg { flex: none; }
.icon > svg, .tw-icon svg, .tw-btn svg, .sec-tools svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.panel { max-width: calc(100vw - 24px); max-height: calc(100dvh - 24px); }
.panel:focus { outline: none; }
.tabs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; scrollbar-color: var(--p16) transparent; }
.tabs button { min-height: 34px; }
.panel[data-dock='bottom'] .tabs { min-width: 0; }
.panel[data-dock='bottom'] .sections { grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); }
.head .tools { gap: 0; }
.head .title { white-space: nowrap; }
.bar-tools { flex-wrap: wrap; }
.bar-meta { min-width: 110px; }
.bar-tools .text-btn { padding-inline: 6px; font-size: 11.5px; }
.foot { flex-wrap: wrap; gap: 2px; }
.foot .primary { padding-inline: 10px; }
.foot .text-btn { padding-inline: 6px; }
.foot .icon { width: 26px; }
.keys { padding: 10px 6px; color: var(--p72); line-height: 22px; }
.text-btn[aria-pressed='true'] { background: var(--p); color: var(--k); }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
.tw-row { display: grid; grid-template-columns: 14px minmax(0, 1fr) minmax(0, 1.38fr) 20px; align-items: center; column-gap: 6px; min-height: 32px; padding: 1px 0; border-radius: 8px; }
.tw-row:hover { background: rgb(244 239 228 / 0.035); }
.tw-row[data-wide] { grid-template-columns: 14px minmax(0, 1fr) 20px; }
.tw-row[data-type='ease'] { grid-template-columns: 14px minmax(0, 1fr) 20px; row-gap: 4px; padding-bottom: 6px; }
.tw-row[data-type='ease'] .tw-row__control { grid-column: 2 / -1; grid-row: 2; }
.tw-row[data-type='ease'] .tw-row__lock { grid-column: 3; grid-row: 1; }
.tw-row__reset { width: 14px; height: 14px; display: grid; place-items: center; border-radius: 50%; }
.tw-row__reset::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--y); transform: scale(0); transition: transform .3s cubic-bezier(.16,1,.3,1); }
.tw-row[data-changed] .tw-row__reset::before { transform: scale(1); }
.tw-row[data-changed] .tw-row__reset:hover::before { transform: scale(1.5); }
.tw-row__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--p72); cursor: default; }
.tw-row[data-changed] .tw-row__label { color: var(--p); }
.tw-row[data-scrub] .tw-row__label { cursor: ew-resize; touch-action: pan-y; }
.tw-row__label mark { color: var(--k); background: var(--y); border-radius: 2px; }
.tw-row__id { display: block; font-size: 9px; color: var(--p56); overflow: hidden; text-overflow: ellipsis; }
.tw-row__control { min-width: 0; display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.tw-row__lock { display: grid; place-items: center; width: 20px; height: 26px; border-radius: 6px; opacity: 0; color: var(--p56); }
.tw-row__lock svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.tw-row:hover .tw-row__lock, .tw-row:focus-within .tw-row__lock, .tw-row__lock[aria-pressed='true'] { opacity: 1; }
.tw-row__lock[aria-pressed='true'] { color: var(--y); }
.tw-range { display: flex; gap: 8px; align-items: center; width: 100%; min-width: 0; }
.tw-slider { position: relative; flex: 1; min-width: 20px; height: 28px; border-radius: 6px; }
.tw-slider input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; margin: 0; touch-action: none; }
.tw-slider:has(:focus-visible) { outline: 2px solid var(--y); }
.tw-slider__track, .tw-slider__fill { position: absolute; top: 50%; height: 2px; margin-top: -1px; border-radius: 1px; }
.tw-slider__track { left: 0; right: 0; background: var(--p16); }
.tw-slider__fill { background: var(--y); }
.tw-slider__band { display: none; }
.tw-slider__tick { position: absolute; top: 50%; width: 1px; height: 8px; margin: -4px 0 0 -.5px; background: var(--p36); }
.tw-slider__thumb { position: absolute; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; background: var(--p); box-shadow: 0 0 0 3px var(--k), 0 2px 6px rgb(0 0 0 / .5); transition: transform .2s; pointer-events: none; }
.tw-slider:hover .tw-slider__thumb { transform: scale(1.15); }
.tw-num { display: flex; align-items: center; flex: none; width: 80px; height: 26px; padding: 0 6px; border-radius: 7px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); }
.tw-num input { width: 100%; min-width: 0; background: none; border: 0; padding: 0; text-align: right; font-size: 12px; outline: none; }
.tw-num:focus-within { box-shadow: inset 0 0 0 1px var(--y); }
.tw-num > span { flex: none; font-size: 9px; color: var(--p56); padding-left: 2px; }
.tw-switch { display: block; position: relative; width: 34px; height: 20px; }
.tw-switch input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; z-index: 1; }
.tw-switch > span { position: absolute; inset: 0; border-radius: 10px; background: var(--k3); box-shadow: inset 0 0 0 1px var(--p10); transition: background-color .25s; }
.tw-switch > span::after { content: ''; position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--p72); transition: transform .3s cubic-bezier(.16,1,.3,1); }
.tw-switch input:checked + span { background: var(--p); }
.tw-switch input:checked + span::after { transform: translateX(14px); background: var(--k); }
.tw-switch:has(:focus-visible) { outline: 2px solid var(--y); outline-offset: 2px; border-radius: 10px; }
.tw-select-wrap { width: 100%; min-width: 0; }
.tw-select-row { display: flex; padding: 1px; gap: 2px; align-items: center; border-radius: 9px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); }
.tw-select-row .icon { width: 22px; height: 24px; flex: none; }
.tw-select { width: 100%; min-width: 0; height: 26px; padding: 0 4px; border: 0; border-radius: 7px; background: var(--k2); color: var(--p); font-size: 12px; cursor: pointer; }
.tw-select option { background: var(--k); color: var(--p); }
.tw-specimen { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 15px; line-height: 20px; color: var(--p72); padding: 3px 4px 0; }
.tw-color { display: flex; align-items: center; gap: 6px; width: 100%; }
.tw-swatch { flex: none; width: 24px; height: 24px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 1px var(--p16); }
.tw-hex { width: 82px; min-width: 0; height: 26px; padding: 0 8px; border: 0; border-radius: 7px; background: var(--k2); font-size: 12px; box-shadow: inset 0 0 0 1px var(--p10); }
.tw-row__extra { width: 100%; padding: 10px; border-radius: 12px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); }
.tw-palette { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.tw-palette button { width: 20px; height: 20px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 1px var(--p16); }
.tw-palette label { display: flex; gap: 4px; font-size: 11px; }
.tw-palette input { width: 22px; height: 22px; padding: 0; border: 0; }
.tw-alpha { display: flex; gap: 6px; align-items: center; margin-top: 10px; font-size: 11px; }
.tw-alpha input { min-width: 0; width: 100%; }
.tw-ease { width: 100%; display: flex; align-items: center; gap: 8px; padding: 0 8px 0 4px; height: 32px; border-radius: 9px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); }
.tw-ease__thumb { display: flex; flex: 1; align-items: center; gap: 8px; width: 100%; height: 32px; text-align: left; }
.tw-ease__thumb svg { width: 44px; height: 24px; color: var(--y); }
.tw-ease__thumb span { flex: 1; font-size: 12px; }
.tw-curve { display: flex; flex-direction: column; gap: 8px; }
.tw-curve > svg { width: 100%; max-height: 240px; touch-action: none; }
.tw-curve__grid { fill: none; stroke: var(--p16); }
.tw-curve__arm { stroke: var(--p56); }
.tw-curve__line { fill: none; stroke: var(--y); stroke-width: 2; }
.tw-curve__handle { fill: var(--p); stroke: var(--k); stroke-width: 3; cursor: grab; }
.tw-curve__handle:focus-visible { outline: none; stroke: var(--y); }
.tw-curve__side { display: flex; flex-direction: column; gap: 8px; }
.tw-curve__presets { display: flex; flex-wrap: wrap; gap: 3px; }
.tw-curve__preview { height: 18px; border-radius: 9px; background: var(--k3); padding: 2px; }
.tw-curve__preview span { display: block; width: calc(100% - 14px); height: 14px; animation: tw-run 1.7s var(--curve) infinite; }
.tw-curve__preview span::after { content: ''; display: block; width: 14px; height: 14px; border-radius: 50%; background: var(--y); }
@keyframes tw-run { 0%, 10% { transform: translateX(0); } 75%, 100% { transform: translateX(100%); } }
.tw-curve__values { font: 11px/16px ui-monospace, monospace; color: var(--p72); overflow-wrap: anywhere; }
.tw-action { width: 100%; min-height: 32px; border-radius: 10px; background: var(--k2); font-weight: 500; box-shadow: inset 0 0 0 1px var(--p16); }
.tw-btn, .tw-chip, .tw-icon { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 9px; height: 28px; padding: 0 10px; color: var(--p72); font-weight: 500; }
.tw-icon { width: 28px; padding: 0; }
.tw-btn:hover, .tw-chip:hover, .tw-icon:hover { background: var(--p10); color: var(--p); }
.tw-btn--ink, .tw-chip[aria-pressed='true'] { background: var(--p); color: var(--k); }
.tw-chip { font-size: 11px; height: 25px; padding: 0 6px; }
.tw-looks { display: flex; flex-direction: column; gap: 14px; }
.tw-looks__label { padding: 6px 6px 4px; font-size: 10.5px; font-weight: 500; letter-spacing: .16em; text-transform: uppercase; color: var(--p56); }
.tw-presets { display: flex; flex-direction: column; }
.tw-preset { width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 8px 10px; border-radius: 10px; text-align: left; }
.tw-preset:hover { background: var(--p10); }
.tw-preset[aria-pressed='true'] { box-shadow: inset 0 0 0 1px var(--p16); }
.tw-preset__name { font-weight: 600; font-size: 13px; }
.tw-preset__note { color: var(--p56); font-size: 11.5px; line-height: 15px; }
.tw-dice, .tw-slots { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; padding: 0 6px; }
.tw-dice__heat { width: 100%; display: flex; flex-direction: column; gap: 4px; margin-top: 4px; }
.tw-dice__heat input { width: 100%; }
.tw-dice__heat small { display: flex; justify-content: space-between; color: var(--p56); font-size: 10px; }
input[type='range'] { accent-color: var(--y); }
.tw-slot { width: 34px; height: 30px; border-radius: 9px; box-shadow: inset 0 0 0 1px var(--p16); color: var(--p72); }
.tw-slot[aria-pressed='true'] { background: var(--p); color: var(--k); }
.tw-slots__hint { width: 100%; color: var(--p56); font-size: 11px; line-height: 16px; }
.tw-snap-new { display: flex; gap: 6px; padding: 0 6px; }
.tw-snap-new input, .tw-snap input { width: 100%; min-width: 0; height: 32px; padding: 0 8px; border: 0; border-radius: 10px; background: var(--k); box-shadow: inset 0 0 0 1px var(--p10); }
.tw-snaps { margin-top: 6px; }
.tw-snap { display: flex; align-items: center; gap: 2px; padding: 3px 6px; }
.tw-snap__load { flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 6px; text-align: left; border-radius: 8px; }
.tw-snap__load small { color: var(--p56); font-size: 11px; }
.tw-snap__load:hover { background: var(--p10); }
.tw-toast, .tw-compare, .tw-ask { position: fixed; z-index: 6; bottom: 64px; left: 50%; transform: translateX(-50%); padding: 9px 14px; border-radius: 16px; background: var(--p); color: var(--k); box-shadow: 0 10px 24px rgb(0 0 0 / .35); max-width: calc(100vw - 24px); }
.tw-toast, .tw-compare { pointer-events: none; }
.tw-ask { pointer-events: auto; display: flex; gap: 8px; align-items: center; }
.tw-ask .tw-btn { color: var(--k); box-shadow: inset 0 0 0 1px var(--k3); }
.tw-compare { left: 12px; transform: none; bottom: 12px; }
.tw[data-peek] .panel { opacity: .35; transition: opacity .15s; }
@media (max-width: 640px) {
  .panel[data-dock] { left: 0 !important; right: 0; top: auto !important; bottom: 0; width: 100% !important; height: 88dvh !important; max-width: 100%; max-height: 88dvh; border-radius: var(--radius) var(--radius) 0 0; }
  .head { padding-left: 12px; gap: 4px; }
  .head .icon { width: 30px; height: 40px; }
  .head .title { gap: 6px; font-size: 13px; }
  .dock-switch, .resize { display: none; }
  .panel[data-dock='bottom'] .nav { display: block; }
  .panel[data-dock='bottom'] .search { width: 100%; }
  .panel[data-dock='bottom'] .tabs { margin: 8px -12px 0; }
  .panel[data-wide] .sections { display: flex; }
  .tw-row { grid-template-columns: 14px minmax(0, .9fr) minmax(0, 1.5fr) 20px; min-height: 40px; }
  .tw-row__lock { opacity: .6; min-height: 32px; }
  .tw-num { height: 32px; }
  .tw-slider { height: 36px; }
  .tw-select-row { min-height: 32px; }
  .foot .icon { width: 24px; height: 32px; }
  .foot .primary { font-size: 11.5px; }
  .pop { top: 56px; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`
