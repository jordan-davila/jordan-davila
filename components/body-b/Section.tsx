import type { ReactNode } from 'react'
import { pad } from '@/lib/format'
import { LanePoint } from './KoiPoint'

type Props = { id?: string; title?: string; number?: number; rail?: ReactNode; className?: string; children: ReactNode }

/** One ledger section: a sticky left rail with the number and title, the content in the right columns, the koi's lane in the margin. */
export function Section({ id, title, number, rail, className = '', children }: Props) {
  return (
    <section className={`b-sec ${className}`} aria-labelledby={title ? id : undefined} data-b-in="">
      <div className="b-sec__rail">
        <div className="b-sec__mark">
          {number ? <span className="b-sec__no" aria-hidden="true">{pad(number)}</span> : null}
          {title ? <h2 id={id} className="b-sec__title">{title}</h2> : null}
          {rail}
        </div>
      </div>
      <div className="b-sec__body">{children}</div>
      <LanePoint />
    </section>
  )
}

/** Numbered rows on hairlines: the counter in the first column, the text in the second. */
export function Rows({ items, ordered = true, lead = false }: { items: ReactNode[]; ordered?: boolean; lead?: boolean }) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag className={`b-rows${lead ? ' b-rows--lead' : ''}`} role="list">
      {items.map((item, index) => <li key={index} className="b-rows__row" data-b-in="">{item}</li>)}
    </Tag>
  )
}
