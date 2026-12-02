import type { CSSProperties, RefObject } from 'react'
import { PLATES, plateUrl } from '@/lib/ink/manifest'
import { InkMedia } from './InkMedia'

/** Props of an ink plate. The caller sizes and places the box, the stage draws the ink into it. */
export type InkPlateProps = {
  plate: string
  layer?: 'under' | 'over'
  reveal?: 'enter' | 'load' | 'manual' | 'none'
  progress?: number
  window?: [number, number]
  delay?: number
  duration?: number
  fit?: 'contain' | 'cover'
  focus?: [number, number]
  tone?: 'ink' | 'soft' | 'vermilion'
  flip?: 'x' | 'y' | 'xy'
  rotate?: number
  night?: boolean
  backing?: boolean | 'shape'
  feather?: [number, number]
  hang?: boolean
  media?: RefObject<HTMLVideoElement | HTMLImageElement | null>
  alt?: string
  className?: string
  style?: CSSProperties
}

/** One baked ink plate: an empty box the ink stage paints, with a plain image inside for when the stage is off. */
export function InkPlate({ plate, layer = 'over', reveal = 'enter', progress, window: span, delay, duration, fit = 'contain', focus, tone = 'ink', flip, rotate, night, backing = false, feather, hang, media, alt, className, style }: InkPlateProps) {
  const entry = PLATES[plate]
  if (!entry) {
    if (process.env.NODE_ENV !== 'production') console.warn(`ink: no plate "${plate}" in public/ink/plates.json`)
    return null
  }
  const ink = plateUrl(entry.ink)
  const turn = [flip?.includes('x') ? 'scaleX(-1)' : '', flip?.includes('y') ? 'scaleY(-1)' : '', rotate ? `rotate(${rotate}deg)` : ''].filter(Boolean).join(' ')
  const position = focus ? `${focus[0] * 100}% ${focus[1] * 100}%` : undefined
  const still: CSSProperties = { objectFit: fit, objectPosition: position, transform: turn || undefined, opacity: tone === 'soft' ? 0.14 : undefined }
  const mask = ink ? `url("${ink}") ${position ?? 'center'} / ${fit} no-repeat` : undefined

  return (
    <span
      className={['ink-plate', className].filter(Boolean).join(' ')}
      style={{ aspectRatio: `${entry.w} / ${entry.h}`, ...style }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      data-ink-plate={plate}
      data-ink-kind={entry.kind}
      data-ink-src={ink}
      data-ink-arrival={plateUrl(entry.arrival)}
      data-ink-size={`${entry.w} ${entry.h}`}
      data-ink-layer={layer}
      data-ink-reveal={reveal}
      data-ink-progress={progress}
      data-ink-window={span ? span.join(' ') : undefined}
      data-ink-delay={delay}
      data-ink-duration={duration}
      data-ink-fit={fit}
      data-ink-focus={focus ? focus.join(' ') : undefined}
      data-ink-tone={tone}
      data-ink-flip={flip}
      data-ink-rotate={rotate}
      data-ink-night={night ? '' : undefined}
      data-ink-backing={backing === 'shape' ? 'shape' : backing ? '' : undefined}
      data-ink-feather={feather ? feather.join(' ') : undefined}
      data-ink-hang={hang ? '' : undefined}
    >
      {ink && tone === 'vermilion' ? <span className="ink-plate__img ink-plate__img--mark" style={{ WebkitMask: mask, mask, transform: turn || undefined }} /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element -- the plain fallback of a canvas plate: no layout to shift, lazy, sized by its box */}
      {ink && tone !== 'vermilion' ? <img className="ink-plate__img" src={ink} alt="" loading="lazy" decoding="async" draggable={false} style={still} /> : null}
      {media ? <InkMedia media={media} /> : null}
    </span>
  )
}
