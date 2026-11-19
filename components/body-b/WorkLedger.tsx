'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Dot } from '@/components/ui/Dot'
import type { Category, Filter, ProjectEntry, Tag } from '@/content/types'
import { pad } from '@/lib/format'
import { LanePoint } from './KoiPoint'

type Row = ProjectEntry & { client: string | null }
type ClientId = 'all' | Exclude<Category, 'thorium'>
type Props = { rows: Row[]; clientFilters: Filter<ClientId>[]; tagFilters: Filter<Tag>[]; tagLabels: Record<Tag, string> }

/** The work catalogue as one table: the filters stay in the sticky left rail, each row is a link to its project. */
export function WorkLedger({ rows, clientFilters, tagFilters, tagLabels }: Props) {
  const [client, setClient] = useState<ClientId>('all')
  const [tag, setTag] = useState<Tag | null>(null)
  const shown = rows.filter((row) => (client === 'all' || row.category === client) && (!tag || row.tags.includes(tag)))
  return (
    <section className="b-sec b-work" aria-label="Projects">
      <div className="b-sec__rail">
        <div className="b-sec__mark b-filters" role="group" aria-label="Filter projects">
          <div className="b-filters__row">
            <span className="b-filters__label">Client</span>
            <ul className="b-filters__list" role="list">{clientFilters.map((f) => <li key={f.id}><button type="button" className="b-chip" aria-pressed={client === f.id} onClick={() => setClient(f.id)}>{client === f.id ? <Dot /> : null}{f.label}</button></li>)}</ul>
          </div>
          <div className="b-filters__row">
            <span className="b-filters__label">Shows</span>
            <ul className="b-filters__list" role="list">{tagFilters.map((f) => <li key={f.id}><button type="button" className="b-chip" aria-pressed={tag === f.id} onClick={() => setTag(tag === f.id ? null : f.id)}>{tag === f.id ? <Dot /> : null}{tagLabels[f.id]}</button></li>)}</ul>
          </div>
          <p className="b-filters__count" aria-live="polite" aria-atomic="true">{pad(shown.length)} of {pad(rows.length)}</p>
        </div>
      </div>
      <div className="b-sec__body">
        {shown.length ? (
          <table className="b-ledger b-ledger--work" role="table" aria-label="Projects">
            <thead className="visually-hidden" role="rowgroup">
              <tr role="row"><th role="columnheader" scope="col">Number</th><th role="columnheader" scope="col">Project</th><th role="columnheader" scope="col">What it is</th><th role="columnheader" scope="col">Client</th><th role="columnheader" scope="col">Years</th></tr>
            </thead>
            <tbody role="rowgroup">
              {shown.map((row) => (
                <tr key={row.slug} role="row" className="b-ledger__row">
                  <td role="cell" className="b-ledger__cell b-ledger__cell--no">{pad(row.index)}</td>
                  <th role="rowheader" scope="row" className="b-ledger__cell b-ledger__cell--name"><Link className="b-work__link" href={`/work/${row.slug}`}>{row.name}</Link></th>
                  <td role="cell" className="b-ledger__cell b-ledger__cell--meta">{row.label}</td>
                  <td role="cell" className="b-ledger__cell b-ledger__cell--place">{row.client}</td>
                  <td role="cell" className="b-ledger__cell b-ledger__cell--when">{row.years}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="b-work__empty">No projects match both filters.</p>
        )}
      </div>
      <LanePoint y={5} /><LanePoint y={14} />
      <LanePoint y={50} />
      <LanePoint y={98} at={0.55} />
    </section>
  )
}
