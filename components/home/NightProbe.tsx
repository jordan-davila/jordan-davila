'use client'

import { useEffect } from 'react'

type Sample = { text: string; contrast: number; color: string; weight: string; stroke: string; tone: string | undefined; ground: number[]; box: number[] }
type Result = { scroll: number; width: number; height: number; minimum: number | null; samples: Sample[]; error?: string }

declare global {
  interface Window { __nightProbe?: () => Promise<Result> }
}

const luminance = (rgb: number[]) => rgb.map((n) => { const v = n / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)

/** Opt-in pixel measurements taken while the WebGL drawing buffer still holds the stage frame. */
export function NightProbe() {
  useEffect(() => {
    if (new URLSearchParams(location.search).get('probe') !== '1') return
    window.__nightProbe = () => new Promise((resolve) => {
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
          if (el.closest('[aria-hidden="true"]') || ![...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim())) continue
          const box = el.getBoundingClientRect()
          const style = getComputedStyle(el)
          if (!box.width || !box.height || box.right <= 0 || box.left >= innerWidth || box.bottom <= 0 || box.top >= innerHeight || style.visibility === 'hidden') continue
          const x = Math.max(0, Math.floor((box.left - bounds.left) * sx))
          const y = Math.max(0, Math.floor((box.top - bounds.top) * sy))
          const w = Math.min(copy.width - x, Math.ceil(Math.min(box.right, innerWidth) * sx - x))
          const h = Math.min(copy.height - y, Math.ceil(Math.min(box.bottom, innerHeight) * sy - y))
          if (w <= 0 || h <= 0) continue
          const pixels = context.getImageData(x, y, w, h).data
          // A split box (the flood crossing it) is measured on each side of its ink front, with each side's own colour.
          const mixed = el.closest<HTMLElement>("[data-tone='mix']")
          const cut = mixed ? Math.round((mixed.getBoundingClientRect().left + parseFloat(mixed.style.getPropertyValue('--night-x') || '0') - bounds.left) * sx) - x : -1
          const ratio = (from: number, to: number, fill: number[]) => {
            const mean = [0, 0, 0]
            let count = 0
            for (let row = 0; row < h; row++) for (let col = Math.max(0, from); col < Math.min(w, to); col++) { const i = (row * w + col) * 4; for (let c = 0; c < 3; c++) mean[c] += pixels[i + c]; count++ }
            if (!count) return { contrast: Infinity, mean }
            for (let c = 0; c < 3; c++) mean[c] /= count
            const a = luminance(fill), b = luminance(mean)
            return { contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), mean }
          }
          const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
          const rgb = (hex: string) => (hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i) ?? []).slice(1, 4).map((n) => parseInt(n, 16))
          const whole = ratio(0, w, style.color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [0, 0, 0])
          const left = mixed ? ratio(0, cut, rgb(css('--color-night-paper'))) : whole
          const right = mixed ? ratio(cut, w, rgb(css('--color-ink'))) : whole
          const contrast = Math.min(left.contrast, right.contrast)
          const mean = (left.contrast <= right.contrast ? left : right).mean
          result.samples.push({ text: el.textContent!.trim(), contrast, color: style.color, weight: style.fontWeight, stroke: style.webkitTextStrokeWidth, tone: el.dataset.tone, ground: mean, box: [box.left, box.top, box.width, box.height] })
        }
        result.minimum = result.samples.length ? Math.min(...result.samples.map((sample) => sample.contrast)) : null
        resolve(result)
      }
    })
    return () => { delete window.__nightProbe }
  }, [])
  return null
}
