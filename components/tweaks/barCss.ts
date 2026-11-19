/** Styles of the tweak bar, injected into its shadow root so the page and the bar never style each other. */
export const BAR_CSS = `
:host {
  all: initial;
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  pointer-events: none;
  --k: #1c1a1b;
  --k2: #262324;
  --k3: #322f30;
  --p: #f4efe4;
  --p72: rgb(244 239 228 / 0.72);
  --p56: rgb(244 239 228 / 0.56);
  --p36: rgb(244 239 228 / 0.36);
  --p16: rgb(244 239 228 / 0.16);
  --p10: rgb(244 239 228 / 0.1);
  --y: #dbc231;
  --r: #e05a4f;
  --radius: 24px;
  font-family: var(--font-text), system-ui, sans-serif;
  font-size: 12.5px;
  line-height: 16px;
  color: var(--p);
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
  font-synthesis: none;
  letter-spacing: 0;
  text-transform: none;
  cursor: auto;
}
* { box-sizing: border-box; }
button, input, select, textarea { font: inherit; color: inherit; letter-spacing: inherit; margin: 0; }
button { cursor: pointer; background: none; border: 0; padding: 0; }
button:disabled { cursor: default; opacity: 0.32; }
:focus-visible { outline: 2px solid var(--y); outline-offset: 2px; }
p, h2 { margin: 0; }
[hidden] { display: none !important; }

.launcher {
  position: fixed;
  right: 16px;
  bottom: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px 0 12px;
  border-radius: 999px;
  background: var(--k);
  color: var(--p);
  font-weight: 500;
  font-size: 13px;
  box-shadow: 0 0 0 1px var(--p16), 0 10px 30px rgb(0 0 0 / 0.28), 0 2px 6px rgb(0 0 0 / 0.2);
  pointer-events: auto;
  transition: transform 0.35s cubic-bezier(.16,1,.3,1), opacity 0.25s;
}
.launcher:hover { transform: translateY(-2px); }
.launcher .mark { width: 8px; height: 8px; border-radius: 50%; background: var(--y); }
.launcher kbd { font: inherit; font-size: 11px; color: var(--p56); }

.count, .badge {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--p10);
  color: var(--p72);
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
}
.count[data-on] { background: var(--y); color: var(--k); }
.badge { background: var(--y); color: var(--k); min-width: 16px; height: 16px; font-size: 10.5px; }

.panel {
  position: fixed;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--k);
  color: var(--p);
  border-radius: var(--radius);
  box-shadow: 0 0 0 1px var(--p16), 0 24px 60px rgb(0 0 0 / 0.36), 0 6px 16px rgb(0 0 0 / 0.22);
  pointer-events: auto;
  overflow: hidden;
  animation: rise 0.42s cubic-bezier(.16,1,.3,1);
}
@keyframes rise { from { opacity: 0; transform: translateY(12px) scale(0.985); } }
@media (prefers-reduced-motion: reduce) { .panel { animation: none; } }
.panel[data-dock='right'] { top: 12px; right: 12px; bottom: 12px; }
.panel[data-dock='left'] { top: 12px; left: 12px; bottom: 12px; }
.panel[data-dock='bottom'] { left: 12px; right: 12px; bottom: 12px; }
.panel[data-dock='sheet'] { left: 0; right: 0; bottom: 0; max-height: 88svh; border-radius: var(--radius) var(--radius) 0 0; }
.panel[data-dock='float'] { min-width: 300px; }

.resize { position: absolute; z-index: 3; }
.resize[data-edge='w'] { left: 0; top: 24px; bottom: 24px; width: 8px; cursor: ew-resize; }
.resize[data-edge='e'] { right: 0; top: 24px; bottom: 24px; width: 8px; cursor: ew-resize; }
.resize[data-edge='n'] { top: 0; left: 24px; right: 24px; height: 8px; cursor: ns-resize; }
.resize[data-edge='se'] { right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize; background: linear-gradient(135deg, transparent 50%, var(--p36) 50%, var(--p36) 58%, transparent 58%, transparent 70%, var(--p36) 70%, var(--p36) 78%, transparent 78%); }
.resize:hover { background-color: var(--p10); }
.grabber { flex: none; height: 18px; display: grid; place-items: center; cursor: ns-resize; touch-action: none; }
.grabber::before { content: ''; width: 40px; height: 4px; border-radius: 2px; background: var(--p36); }

.head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 10px 6px 18px;
}
.panel[data-dock='float'] .head { cursor: grab; }
.panel[data-dock='float'] .head:active { cursor: grabbing; }
.title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; letter-spacing: -0.005em; }
.title .mark { width: 9px; height: 9px; border-radius: 50%; background: var(--y); box-shadow: 0 0 0 3px rgb(219 194 49 / 0.18); }
.tools { display: flex; align-items: center; gap: 2px; }
.icon {
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  color: var(--p72);
  transition: background-color 0.2s, color 0.2s;
}
.icon:hover:not(:disabled) { background: var(--p10); color: var(--p); }
.icon:active:not(:disabled) { background: var(--p16); }
.icon.sm { width: 26px; height: 26px; border-radius: 8px; }

.nav { flex: none; padding: 4px 12px 0; }
.search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 12px;
  border-radius: 12px;
  background: var(--k2);
  color: var(--p56);
  box-shadow: inset 0 0 0 1px var(--p10);
}
.search:focus-within { box-shadow: inset 0 0 0 1px var(--p36); color: var(--p); }
.search input { flex: 1; min-width: 0; height: 100%; background: none; border: 0; outline: none; color: var(--p); }
.search input::placeholder { color: var(--p56); }
.search input::-webkit-search-cancel-button { filter: invert(1) opacity(0.6); }
.tabs {
  display: flex;
  gap: 2px;
  flex-wrap: wrap;
  margin: 8px -12px 0;
  padding: 0 12px;
  box-shadow: inset 0 -1px 0 var(--p10);
}
.tabs button {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 10px;
  color: var(--p56);
  font-weight: 500;
  box-shadow: inset 0 -2px 0 transparent;
  transition: color 0.2s, box-shadow 0.25s;
}
.tabs button:hover { color: var(--p); }
.tabs button[aria-selected='true'] { color: var(--p); box-shadow: inset 0 -2px 0 var(--y); }
.tabs button:focus-visible { outline-offset: -2px; border-radius: 8px; }

.panel[data-dock='bottom'] .nav { display: flex; align-items: flex-end; gap: 12px; }
.panel[data-dock='bottom'] .search { width: 240px; flex: none; margin-bottom: 4px; }
.panel[data-dock='bottom'] .tabs { flex: 1; margin: 0; box-shadow: none; }
.panel[data-dock='bottom'] .head { padding-bottom: 0; }

.body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 12px 16px; scrollbar-width: thin; scrollbar-color: var(--p16) transparent; }
.bar-tools { display: flex; align-items: center; gap: 4px; min-height: 36px; padding: 6px 6px 2px; color: var(--p56); }
.bar-meta { flex: 1; font-size: 11.5px; }
.text-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border-radius: 9px;
  color: var(--p72);
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.2s, color 0.2s;
}
.text-btn:hover:not(:disabled) { background: var(--p10); color: var(--p); }
.text-btn[data-armed] { background: var(--r); color: var(--p); }
.primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--p);
  color: var(--k);
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.2s, transform 0.2s;
}
.primary:hover { background: var(--y); }
.primary:active { transform: scale(0.97); }

.sections { display: flex; flex-direction: column; }
.panel[data-dock='bottom'] .sections { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); column-gap: 20px; align-items: start; }
.panel[data-wide] .sections { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; align-items: start; }
.sec { border-top: 1px solid var(--p10); }
.sec:first-child { border-top: 0; }
.sec-head { display: flex; align-items: center; gap: 4px; padding: 6px 0 2px; }
.sec-toggle { flex: 1; display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 4px; border-radius: 8px; text-align: left; }
.sec-toggle:hover .sec-title { color: var(--p); }
.chev { display: inline-grid; color: var(--p56); transition: transform 0.25s cubic-bezier(.16,1,.3,1); }
.sec[data-collapsed] .chev { transform: rotate(-90deg); }
.chev[data-open] { transform: rotate(180deg); }
.sec-title { font-size: 10.5px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; color: var(--p72); }
.sec-tools { display: flex; gap: 2px; opacity: 0.6; transition: opacity 0.2s; }
.sec-head:hover .sec-tools, .sec-tools:focus-within { opacity: 1; }
.sec-body { padding: 0 0 10px; }

.row {
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr) minmax(0, 1.38fr);
  align-items: center;
  column-gap: 6px;
  min-height: 32px;
  padding: 1px 4px 1px 0;
  border-radius: 8px;
}
.row:hover { background: rgb(244 239 228 / 0.035); }
.row[data-wide] { grid-template-columns: 14px minmax(0, 1fr); row-gap: 4px; padding-bottom: 6px; }
.row[data-wide] .ctl { grid-column: 2 / -1; }
.row[data-type='action'] .ctl { grid-column: 2 / -1; }
.dot { width: 14px; height: 14px; display: grid; place-items: center; border-radius: 50%; }
.dot::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--y); transform: scale(0); transition: transform 0.3s cubic-bezier(.16,1,.3,1); }
.row[data-changed] .dot::before { transform: scale(1); }
.row[data-changed] .dot:hover::before { transform: scale(1.5); }
.dot[aria-hidden='true'] { pointer-events: none; }
.lbl { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--p72); cursor: default; }
.row[data-changed] .lbl { color: var(--p); }
.ctl { min-width: 0; display: flex; align-items: center; gap: 8px; }

.slider { position: relative; flex: 1; height: 28px; cursor: ew-resize; touch-action: none; border-radius: 6px; }
.slider:focus-visible { outline-offset: 0; }
.rail, .fill { position: absolute; top: 50%; height: 2px; margin-top: -1px; border-radius: 1px; }
.rail { left: 0; right: 0; background: var(--p16); }
.fill { left: calc(var(--a) * 100%); width: calc((var(--b) - var(--a)) * 100%); background: var(--y); }
.tick { position: absolute; top: 50%; left: calc(var(--d) * 100%); width: 1px; height: 8px; margin: -4px 0 0 -0.5px; background: var(--p36); }
.thumb {
  position: absolute;
  top: 50%;
  left: calc(var(--v) * 100%);
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  border-radius: 50%;
  background: var(--p);
  box-shadow: 0 0 0 3px var(--k), 0 2px 6px rgb(0 0 0 / 0.5);
  transition: transform 0.2s cubic-bezier(.16,1,.3,1);
}
.slider:hover .thumb, .slider:active .thumb { transform: scale(1.15); }
.num {
  flex: none;
  width: 54px;
  height: 26px;
  padding: 0 6px;
  border: 0;
  border-radius: 7px;
  background: var(--k2);
  color: var(--p);
  text-align: right;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  outline: none;
  box-shadow: inset 0 0 0 1px var(--p10);
}
.num:focus { box-shadow: inset 0 0 0 1px var(--y); }

.switch { position: relative; width: 34px; height: 20px; border-radius: 10px; background: var(--k3); transition: background-color 0.25s; box-shadow: inset 0 0 0 1px var(--p10); }
.switch .knob { position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--p72); transition: transform 0.3s cubic-bezier(.16,1,.3,1), background-color 0.25s; }
.switch[aria-checked='true'] { background: var(--p); }
.switch[aria-checked='true'] .knob { transform: translateX(14px); background: var(--k); }

.seg { flex: 1; display: flex; padding: 2px; border-radius: 9px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); }
.seg button { flex: 1 1 0; min-width: 0; height: 24px; padding: 0 4px; border-radius: 7px; color: var(--p56); font-size: 11.5px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: background-color 0.2s, color 0.2s; }
.seg button:hover { color: var(--p); }
.seg button[aria-checked='true'] { background: var(--p); color: var(--k); }

.select-wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.select { display: flex; align-items: center; gap: 2px; padding: 1px; border-radius: 9px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); }
.select select { flex: 1; min-width: 0; height: 26px; padding: 0 4px; border: 0; background: none; color: var(--p); font-size: 12px; outline: none; text-overflow: ellipsis; cursor: pointer; }
.select select option { background: var(--k); color: var(--p); }
.select .icon.sm { width: 22px; height: 24px; border-radius: 7px; }
.specimen { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 15px; line-height: 20px; color: var(--p72); padding: 0 4px; }
.row:has(.specimen) { padding-block: 4px; }

.colour { flex: 1; display: flex; align-items: center; gap: 6px; min-width: 0; }
.swatch { flex: none; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; box-shadow: 0 0 0 1px var(--p16); overflow: hidden; }
.swatch::-webkit-color-swatch-wrapper { padding: 0; }
.swatch::-webkit-color-swatch { border: 0; border-radius: 50%; }
.hex { width: 74px; flex: none; height: 26px; padding: 0 8px; border: 0; border-radius: 7px; background: var(--k2); color: var(--p); font-size: 12px; text-transform: lowercase; outline: none; box-shadow: inset 0 0 0 1px var(--p10); }
.hex:focus { box-shadow: inset 0 0 0 1px var(--y); }
.hex.grow { flex: 1; width: auto; text-transform: none; height: 32px; border-radius: 10px; }
.chips { display: flex; gap: 3px; min-width: 0; overflow: hidden; }
.chip { flex: none; width: 13px; height: 13px; border-radius: 50%; box-shadow: 0 0 0 1px var(--p16); transition: transform 0.2s; }
.chip:hover { transform: scale(1.3); }

.text { width: 100%; min-height: 56px; padding: 8px 10px; border: 0; border-radius: 10px; background: var(--k2); color: var(--p); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; line-height: 16px; resize: vertical; outline: none; box-shadow: inset 0 0 0 1px var(--p10); }
.text:focus { box-shadow: inset 0 0 0 1px var(--y); }
.text::placeholder { color: var(--p36); }
.action { width: 100%; height: 32px; border-radius: 10px; background: var(--k2); color: var(--p); font-weight: 500; box-shadow: inset 0 0 0 1px var(--p16); transition: background-color 0.2s; }
.action:hover { background: var(--k3); }
.action[data-armed] { background: var(--r); }

.ease { flex: 1; min-width: 0; }
.ease-thumb { width: 100%; display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px 0 4px; border-radius: 9px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); color: var(--y); }
.ease-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; color: var(--p); font-size: 12px; }
.ease-ed { margin-top: 6px; padding: 10px; border-radius: 12px; background: var(--k2); box-shadow: inset 0 0 0 1px var(--p10); display: flex; flex-direction: column; gap: 8px; }
.ease-svg { width: 100%; height: auto; display: block; touch-action: none; }
.ease-box { fill: none; stroke: var(--p16); }
.ease-grid { stroke: var(--p10); }
.ease-diag { stroke: var(--p16); stroke-dasharray: 3 3; }
.ease-curve { fill: none; stroke: var(--y); stroke-width: 2; }
.ease-arm { stroke: var(--p56); stroke-width: 1; }
.ease-handle { fill: var(--p); stroke: var(--k); stroke-width: 3; cursor: grab; }
.ease-handle:focus-visible { outline: none; stroke: var(--y); }
.ease-ball { fill: var(--p); }
.ease-track { position: relative; height: 18px; margin: 0 10px 0 4px; border-radius: 9px; background: var(--k3); }
.ease-runner { position: absolute; inset: 0 18px 0 0; }
.ease-runner i { position: absolute; left: 0; top: 2px; width: 14px; height: 14px; border-radius: 50%; background: var(--y); }
.ease-row select { width: 100%; height: 30px; padding: 0 8px; border: 0; border-radius: 8px; background: var(--k); color: var(--p); box-shadow: inset 0 0 0 1px var(--p16); }
.ease-text { width: 100%; height: 28px; padding: 0 8px; border: 0; border-radius: 8px; background: var(--k); color: var(--p72); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; outline: none; box-shadow: inset 0 0 0 1px var(--p10); }

.foot { flex: none; display: flex; align-items: center; gap: 6px; padding: 10px 10px 10px 12px; border-top: 1px solid var(--p10); background: var(--k); }
.foot .spacer { flex: 1; }
.toast { position: absolute; left: 50%; bottom: 64px; z-index: 6; transform: translateX(-50%); max-width: calc(100% - 32px); padding: 7px 14px; border-radius: 999px; background: var(--p); color: var(--k); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: 0 10px 24px rgb(0 0 0 / 0.35); pointer-events: none; animation: rise 0.3s cubic-bezier(.16,1,.3,1); }
.toast:empty { display: none; }
.handoff { display: flex; align-items: center; gap: 2px; }

.pop {
  position: absolute;
  z-index: 5;
  top: 52px;
  right: 12px;
  width: min(340px, calc(100% - 24px));
  max-height: calc(100% - 64px);
  overflow-y: auto;
  padding: 10px;
  border-radius: 16px;
  background: var(--k2);
  box-shadow: 0 0 0 1px var(--p16), 0 18px 40px rgb(0 0 0 / 0.45);
  animation: rise 0.3s cubic-bezier(.16,1,.3,1);
}
.pop-title { padding: 6px 6px 4px; font-size: 10.5px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; color: var(--p56); }
.pop-row { display: flex; gap: 6px; padding-top: 8px; align-items: center; justify-content: flex-end; }
.pop-error { color: var(--r); padding: 4px 6px; }
.dock-pop { width: auto; display: grid; grid-template-columns: repeat(4, auto); gap: 4px; }
.dock-pop button { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 10px; border-radius: 10px; color: var(--p72); font-size: 11px; }
.dock-pop button:hover { background: var(--p10); color: var(--p); }
.dock-pop button[aria-pressed='true'] { background: var(--p); color: var(--k); }
.import-pop { left: 12px; right: 12px; width: auto; }
.preset-list { list-style: none; margin: 0 0 4px; padding: 0; }
.preset { width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 8px 10px; border-radius: 10px; text-align: left; }
.preset:hover { background: var(--p10); }
.preset-name { font-weight: 600; font-size: 13px; }
.preset-note { color: var(--p56); font-size: 11.5px; line-height: 15px; }
.preset-note.pad { padding: 2px 10px 6px; }
.preset-mine { display: flex; align-items: center; gap: 2px; }
.grow { flex: 1; min-width: 0; }
.empty { padding: 24px 8px; color: var(--p56); }

.ov-grid { position: fixed; inset: 0; display: grid; grid-template-columns: repeat(var(--columns, 12), minmax(0, 1fr)); column-gap: var(--column-gap, 2rem); padding-inline: var(--gutter, 4.5rem); pointer-events: none; }
.ov-grid span { background: rgb(205 52 51 / 0.09); box-shadow: inset 1px 0 0 rgb(205 52 51 / 0.35), inset -1px 0 0 rgb(205 52 51 / 0.35); }
.ov-grid b { display: block; padding: 6px 0 0 4px; font-size: 10px; font-weight: 500; color: rgb(205 52 51 / 0.85); }
.ov-baseline { position: fixed; inset: 0; pointer-events: none; background-image: linear-gradient(to bottom, rgb(22 126 185 / 0.28) 1px, transparent 1px); }
.ov-readouts { position: fixed; left: 12px; bottom: 12px; display: flex; flex-direction: column; gap: 4px; pointer-events: none; }
.ov-readouts span { align-self: flex-start; padding: 4px 8px; border-radius: 7px; background: var(--k); color: var(--p); font-size: 11.5px; box-shadow: 0 0 0 1px var(--p16); }
.ov-box { position: fixed; left: 0; top: 0; pointer-events: none; outline: 1px solid var(--y); background: rgb(219 194 49 / 0.08); transition: transform 0.08s, width 0.08s, height 0.08s; }
.ov-tip { position: fixed; left: 0; top: 0; max-width: 300px; padding: 8px 10px; border-radius: 10px; background: var(--k); color: var(--p72); font-size: 11.5px; line-height: 16px; pointer-events: none; box-shadow: 0 0 0 1px var(--p16), 0 10px 24px rgb(0 0 0 / 0.35); }
.ov-tip b { color: var(--p); font-weight: 600; }
.ov-tip i { font-style: normal; color: var(--p36); }

@media (max-width: 640px) {
  .row { grid-template-columns: 14px minmax(0, 0.9fr) minmax(0, 1.5fr); min-height: 40px; }
  .icon { width: 40px; height: 40px; }
  .num { height: 32px; }
  .slider { height: 36px; }
  .launcher { right: 12px; bottom: 12px; }
}
`
