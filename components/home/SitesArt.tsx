'use client'

import { InkPlate } from '@/components/Plate'
import { useRef } from 'react'
import { placement } from './placement'
import { SITES } from './Sites'
import { useDrift } from './useDrift'

/** The Sites panel's water: the willow shore far behind the koi, the heron in front of it. */
export function SitesArt() {
  const root = useRef<HTMLDivElement>(null)
  const far = useRef<HTMLDivElement>(null)
  useDrift(root, [[far, 'far', 0.32]])

  return (
    <div ref={root} className="sites-art" style={placement(SITES)}>
      <div ref={far} className="sites-art__far">
        <InkPlate plate="paint-audits-far" layer="under" reveal="enter" className="sites-art__plate" />
      </div>
      <InkPlate plate="paint-audits-near" layer="over" reveal="enter" className="sites-art__heron" />
    </div>
  )
}
