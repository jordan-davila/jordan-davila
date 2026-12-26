import type { CSSProperties } from 'react'
import { KOI_PATH, type KoiPoint } from './koiPoints'

type Part = keyof typeof KOI_PATH

/** The points of the koi's path that belong to one panel or work item, in the order it swims them. */
export function KoiPath({ part }: { part: Part }) {
  const { wide = [], phone = [], short = [] }: { wide?: KoiPoint[]; phone?: KoiPoint[]; short?: KoiPoint[] } = KOI_PATH[part]
  return (
    <>
      {wide.map((p, i) => (
        <div key={`w${i}`} className="koi-anchor koi-path koi-path--wide" data-koi-path="" data-koi-at={p.at} data-koi-size={p.size} data-koi-heading={p.heading} aria-hidden="true" style={{ '--x': p.x, '--y': p.y } as CSSProperties} />
      ))}
      {phone.map((p, i) => <ColumnPoint key={`p${i}`} point={p} />)}
      {short.map((p, i) => <ColumnPoint key={`s${i}`} point={p} className="koi-path--short" />)}
    </>
  )
}

/** A point of the single column. Its box is a hundredth of the drawing's width tall, and the koi's length is counted in it. */
function ColumnPoint({ point: p, className = '' }: { point: KoiPoint; className?: string }) {
  return <div className={`koi-anchor koi-path koi-path--phone ${className}`} data-koi-path="" data-koi-at-phone={p.at} data-koi-size-phone={p.size} data-koi-unit="box" data-koi-heading-phone={p.heading} aria-hidden="true" style={{ '--x': p.x, '--y': p.y, '--dy': p.dy } as CSSProperties} />
}
