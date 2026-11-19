import type { Control, Value } from './types'

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const snap = (v: number, step: number, min: number) => +(Math.round((v - min) / step) * step + min).toFixed(6)
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5

/** Whether "Surprise me" and "Nudge" may touch a control. */
export function canRandomise(control: Control): boolean {
  if (control.type === 'action') return false
  if (control.random === false) return false
  return true
}

/** A value inside the control's wild range, `t` of the way from the current value (0 keeps it, 1 is fully random). */
export function surprise(control: Control, current: Value, t: number): Value {
  switch (control.type) {
    case 'range': {
      const [lo, hi] = control.wild ?? [control.min, control.max]
      const cur = clamp(Number(current), Math.min(lo, control.min), Math.max(hi, control.max))
      let target: number
      if (control.log && lo > 0) target = Math.exp(Math.log(lo) + Math.random() * (Math.log(hi) - Math.log(lo)))
      else target = lo + Math.random() * (hi - lo)
      const v = cur + (target - cur) * t
      return clamp(snap(v, control.step, control.min), control.min, control.max)
    }
    case 'toggle':
      return Math.random() < t * 0.45 ? !current : current
    case 'select':
      return Math.random() < t * 0.85 ? control.options[Math.floor(Math.random() * control.options.length)].value : current
    case 'color':
      // From the default, not the current colour, so lightness (and with it legibility) never drifts over many runs.
      return shiftColor(control.default, t * 70, t * 0.06, t * 0.035)
    case 'ease': {
      const c = current as number[]
      const r = [Math.random(), -0.4 + Math.random() * 1.8, Math.random(), 0.6 + Math.random() * 0.8]
      return c.map((v, i) => +(v + (r[i] - v) * t).toFixed(3)) as [number, number, number, number]
    }
    default:
      return current
  }
}

/** A small step from the current value. */
export function nudge(control: Control, current: Value): Value {
  switch (control.type) {
    case 'range': {
      const [lo, hi] = control.wild ?? [control.min, control.max]
      const v = Number(current) + gauss() * (hi - lo) * 0.07
      return clamp(snap(v, control.step, control.min), control.min, control.max)
    }
    case 'color':
      return shiftColor(String(current), 10, 0.012, 0.012)
    case 'ease': {
      const c = current as number[]
      return c.map((v, i) => +(i % 2 === 0 ? clamp(v + gauss() * 0.06, 0, 1) : v + gauss() * 0.06).toFixed(3)) as [number, number, number, number]
    }
    default:
      return current
  }
}

// ---------- Colour, through OKLCH so lightness (and so legibility) holds while hue wanders ----------

type Rgb = [number, number, number]

/** Parses #rrggbb or #rrggbbaa into 0..1 channels and an alpha. */
export function parseHex(hex: string): { rgb: Rgb; alpha: number } {
  const h = hex.replace('#', '')
  const c = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255
  return { rgb: [c(0), c(2), c(4)], alpha: h.length === 8 ? c(6) : 1 }
}

/** Formats channels back to hex, keeping an alpha byte when it is not opaque. */
export function toHex(rgb: Rgb, alpha = 1): string {
  const b = (v: number) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')
  return `#${b(rgb[0])}${b(rgb[1])}${b(rgb[2])}${alpha < 1 ? b(alpha) : ''}`
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function toOklch([r, g, b]: Rgb): [number, number, number] {
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, Math.hypot(A, Bb), Math.atan2(Bb, A)]
}

function fromOklch([L, C, H]: [number, number, number]): Rgb {
  const A = C * Math.cos(H)
  const B = C * Math.sin(H)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

/** Moves a colour's hue by up to `deg`, its chroma by up to `dc` and its lightness by up to `dl`. */
export function shiftColor(hex: string, deg: number, dc: number, dl: number): string {
  const { rgb, alpha } = parseHex(hex)
  const [L, C, H] = toOklch(rgb)
  const next: [number, number, number] = [clamp(L + gauss() * dl, 0, 1), clamp(C + gauss() * dc, 0, 0.3), H + (gauss() * deg * Math.PI) / 180]
  return toHex(fromOklch(next), alpha)
}
