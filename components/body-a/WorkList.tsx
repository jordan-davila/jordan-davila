'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Category, Filter, Project, Tag } from '@/content/types'
import { HangingIndex } from '@/components/work/HangingIndex'
import { pad } from '@/lib/format'
import { KoiPoint } from './KoiPoint'

type Row = Pick<Project, 'slug' | 'index' | 'name' | 'years' | 'label' | 'category' | 'tags' | 'client'> & { system: boolean }
type ClientId = 'all' | 'systems' | Exclude<Category, 'thorium'>
type Props = { rows: Row[]; clientFilters: Filter<ClientId>[]; tagFilters: Filter<Tag>[]; tagLabels: Record<Tag, string> }

/** The filterable work catalogue: the filters as a hairline table (label and choices, with the count spoken to screen readers only), then one column of plain rows with number, name and line on the left, client and years on the right. On wide windows the row under the pointer hangs its painting in the left margin. */
export function WorkList({ rows, clientFilters, tagFilters, tagLabels }: Props) {
  const [client, setClient] = useState<ClientId>('all')
  const [tag, setTag] = useState<Tag | null>(null)
  useEffect(() => {
    const read = () => {
      const wanted = new URLSearchParams(window.location.search).get('filter')
      const chip = clientFilters.find((f) => f.id === wanted)
      if (chip) setClient(chip.id)
      else if (tagFilters.some((f) => f.id === wanted)) setTag(wanted as Tag)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [clientFilters, tagFilters])
  const shown = rows.filter((row) => (client === 'all' || (client === 'systems' ? row.system : row.category === client)) && (!tag || row.tags.includes(tag)))
  return (
    <section className="a-work" aria-label="Projects">
      <div className="a-filters" role="group" aria-label="Filter projects">
        <div className="a-filters__row" role="group" aria-labelledby="a-filter-client">
          <span id="a-filter-client" className="a-filters__label">Browse</span>
          <ul>{clientFilters.map((f) => <li key={f.id}><button type="button" className="a-chip" aria-pressed={client === f.id} onClick={() => setClient(f.id)}>{f.label}</button></li>)}</ul>
        </div>
        <div className="a-filters__row" role="group" aria-labelledby="a-filter-shows">
          <span id="a-filter-shows" className="a-filters__label">Shows</span>
          <ul>{tagFilters.map((f) => <li key={f.id}><button type="button" className="a-chip" aria-pressed={tag === f.id} onClick={() => setTag(tag === f.id ? null : f.id)}>{tagLabels[f.id]}</button></li>)}</ul>
          <p className="visually-hidden" aria-live="polite" aria-atomic="true">{pad(shown.length)} of {pad(rows.length)}</p>
        </div>
      </div>
      {shown.length ? (
        <ol className="a-projects">
          {shown.map((row) => (
            <li key={row.slug} className="a-project" data-slug={row.slug}>
              <Link className="a-project__link" href={`/work/${row.slug}`} aria-labelledby={`a-project-${row.slug}`}>
                <span className="a-project__number" aria-hidden="true">{pad(row.index)}</span>
                <div className="a-project__main">
                  <h2 id={`a-project-${row.slug}`} className="a-project__name">{row.name}</h2>
                  <p className="a-project__line">{row.label}</p>
                </div>
                <p className="a-project__meta">{row.client ? <span>{row.client}</span> : null}<span>{row.years}</span></p>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="a-work__empty">No projects match both filters.</p>
      )}
      <HangingIndex slugs={shown.map((row) => row.slug)} />
      {[8, 30, 52, 74, 94].map((y) => <KoiPoint key={y} x={91} y={y} at={0.5} size={13} />)}
    </section>
  )
}
