'use client'

import { useRef } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { InkStage } from '@/components/ink/InkStage'

type InkStripProps = { plate: string; values: number[]; film: boolean; cover: boolean }

function Film({ plate, progress }: { plate: string; progress: number }) {
  const video = useRef<HTMLVideoElement>(null)
  return (
    <>
      <video ref={video} src="/media/zacapa-rum/clip.mp4#t=6.4" muted playsInline preload="auto" aria-hidden="true" />
      <InkPlate plate={plate} media={video} fit="cover" reveal="manual" progress={progress} style={{ position: 'absolute', inset: 0, aspectRatio: 'auto' }} />
    </>
  )
}

/** One plate held at several progress values, for review screenshots. */
export function InkStrip({ plate, values, film, cover }: InkStripProps) {
  return (
    <div className="ink-strip" data-koi-space style={{ gridTemplateColumns: `repeat(${values.length}, 1fr)` }}>
      <InkStage mode="fixed" lead />
      <span data-koi-anchor data-koi-size="15" data-koi-size-phone="30" data-koi-loiter="5" style={{ position: 'absolute', left: '50%', top: '90svh', width: 2, height: 2 }} />
      {values.map((value, i) => (
        <div key={i} className={film ? 'ink-strip__cell ink-strip__cell--film' : 'ink-strip__cell'}>
          {film ? <Film plate={plate} progress={value} /> : <InkPlate plate={plate} reveal="manual" progress={value} fit={cover ? 'cover' : 'contain'} focus={cover ? [0.5, 0.66] : undefined} style={cover ? { aspectRatio: '1 / 3' } : undefined} />}
          <p className="ink-strip__label">{value.toFixed(2)}</p>
        </div>
      ))}
    </div>
  )
}
