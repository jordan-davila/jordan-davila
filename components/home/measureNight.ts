type Sample = { text: string; contrast: number; color: string; weight: string; stroke: string; tone: string | undefined; ground: number[]; box: number[] }
export type Result = { scroll: number; width: number; height: number; minimum: number | null; samples: Sample[]; error?: string }

const luminance = (rgb: number[]) => rgb.map((n) => { const v = n / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)

/** Pixel measurements of the night's type, taken while the WebGL drawing buffer still holds the stage frame. */
export const measureNight = (): Promise<Result> =>
  new Promise((resolve) => {
    const result: Result = { scroll: scrollY, width: innerWidth, height: innerHeight, minimum: null, samples: [] }
    const api = window.__koi
    if (!api || document.documentElement.dataset.ink !== 'on') { resolve({ ...result, error: 'WebGL stage unavailable; no canvas contrast measurement possible' }); return }
    const previous = api.afterFrame
    const timeout = window.setTimeout(() => { api.afterFrame = previous; resolve({ ...result, error: 'Stage frame timed out' }) }, 3000)
    api.afterFrame = (canvas) => {
      api.afterFrame = previous
      clearTimeout(timeout)
      previous?.(canvas)
      const copy = document.createElement('canvas')
      copy.width = canvas.width
      copy.height = canvas.height
      const context = copy.getContext('2d', { willReadFrequently: true })!
      context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim()
      context.fillRect(0, 0, copy.width, copy.height)
      context.drawImage(canvas, 0, 0)
      const bounds = canvas.getBoundingClientRect()
      const sx = copy.width / bounds.width
      const sy = copy.height / bounds.height
      for (const el of document.querySelectorAll<HTMLElement>('#galaxy .night :is(p, h1, h2, h3, a, span, li)')) {
        if (el.closest('[aria-hidden="true"], .visually-hidden') || ![...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim())) continue
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        if (!box.width || !box.height || box.right <= 0 || box.left >= innerWidth || box.bottom <= 0 || box.top >= innerHeight || style.visibility === 'hidden') continue
        const x = Math.max(0, Math.floor((box.left - bounds.left) * sx))
        const y = Math.max(0, Math.floor((box.top - bounds.top) * sy))
        const w = Math.min(copy.width - x, Math.ceil(Math.min(box.right, innerWidth) * sx - x))
        const h = Math.min(copy.height - y, Math.ceil(Math.min(box.bottom, innerHeight) * sy - y))
        if (w <= 0 || h <= 0) continue
        const pixels = context.getImageData(x, y, w, h).data
        const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
        const rgb = (hex: string) => (hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i) ?? []).slice(1, 4).map((n) => parseInt(n, 16))
        const ratio = (left: number, top: number, right: number, bottom: number, fill: number[]) => {
          const mean = [0, 0, 0]
          let count = 0
          for (let row = Math.max(0, top); row < Math.min(h, bottom); row++) for (let col = Math.max(0, left); col < Math.min(w, right); col++) { const i = (row * w + col) * 4; for (let c = 0; c < 3; c++) mean[c] += pixels[i + c]; count++ }
          if (!count) return { contrast: Infinity, mean }
          for (let c = 0; c < 3; c++) mean[c] /= count
          const a = luminance(fill), b = luminance(mean)
          return { contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), mean }
        }
        // Type the flood crosses is measured in pieces a few letters wide, each with the colour it has there.
        const mixed = el.closest<HTMLElement>("[data-tone='mix']")
        let worst = mixed ? { contrast: Infinity, mean: [0, 0, 0] } : ratio(0, 0, w, h, style.color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [0, 0, 0])
        if (mixed) {
          const at = mixed.getBoundingClientRect(), lines = mixed.style.getPropertyValue('--night-lines').split(/,\s*(?=linear-gradient)/), height = at.height / lines.length
          lines.forEach((line, i) => {
            const top = Math.round((at.top + i * height - bounds.top) * sy) - y, stops = [...line.matchAll(/--color-(night-paper|ink)\)\s*([\d.-]*)/g)].map((m) => ({ dark: m[1] === 'night-paper', x: Number(m[2] || 0) }))
            for (let piece = 0; piece < at.width; piece += 24) {
              const middle = piece + 12, on = [...stops].reverse().find((stop) => stop.x <= middle) ?? stops[0]
              const left = Math.round((at.left + piece - bounds.left) * sx) - x
              const found = ratio(left, top, left + Math.round(24 * sx), top + Math.round(height * sy), rgb(css(on?.dark ? '--color-night-paper' : '--color-ink')))
              if (found.contrast < worst.contrast) worst = found
            }
          })
        }
        const { contrast, mean } = worst
        result.samples.push({ text: el.textContent!.trim(), contrast, color: style.color, weight: style.fontWeight, stroke: style.webkitTextStrokeWidth, tone: el.dataset.tone, ground: mean, box: [box.left, box.top, box.width, box.height] })
      }
      result.minimum = result.samples.length ? Math.min(...result.samples.map((sample) => sample.contrast)) : null
      resolve(result)
    }
  })
