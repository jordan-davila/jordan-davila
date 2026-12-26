'use client'

import { InkPlate } from '@/components/Plate'
import { useRef } from 'react'
import { RECORD } from './Record'
import { placement } from './placement'
import { useDrift } from './useDrift'

/** The record's three depths: sun and far ridge behind the koi, the near mountain in front of it. */
export function RecordArt() {
  const root = useRef<HTMLDivElement>(null)
  const far = useRef<HTMLDivElement>(null)
  const near = useRef<HTMLDivElement>(null)
  const sun = useRef<HTMLSpanElement>(null)
  useDrift(root, [[sun, 'sun'], [far, 'far'], [near, 'near']])

  return (
    <div ref={root} className="record-art" style={placement(RECORD)}>
      <span ref={sun} className="record-art__sun" />
      <div ref={far} className="record-art__far">
        <InkPlate plate="paint-ridge-far" layer="under" reveal="enter" className="record-art__plate" />
      </div>
      <div ref={near} className="record-art__near">
        <InkPlate plate="paint-ridge-near" layer="over" reveal="enter" backing="shape" className="record-art__plate" />
      </div>
    </div>
  )
}
