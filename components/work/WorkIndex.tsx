'use client'

import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { PagePathPoint } from '@/components/page/PagePathPoint'
import { TallFrame } from '@/components/frame/TallFrame'
import { paintings } from '@/content/paintings'
import { useState } from 'react'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { Dot } from '@/components/ui/Dot'
import type { Category, Filter, ProjectEntry, Tag } from '@/content/types'
import { pad } from '@/lib/format'

type Row = ProjectEntry & { client: string | null }
type ClientId = 'all' | Exclude<Category, 'thorium'>
type Props = { rows: Row[]; clientFilters: Filter<ClientId>[]; tagFilters: Filter<Tag>[]; tagLabels: Record<Tag, string> }

/** A filterable work catalogue with a sticky painting preview and the koi's rest in the white under it. */
export function WorkIndex({ rows, clientFilters, tagFilters, tagLabels }: Props) {
  const [client, setClient] = useState<ClientId>('all')
  const [tag, setTag] = useState<Tag | null>(null)
  const [preview, setPreview] = useState(rows[0])
  const shown = rows.filter((row) => (client === 'all' || row.category === client) && (!tag || row.tags.includes(tag)))
  return (
    <>
      <div className="filters" data-koi-avoid="" role="group" aria-label="Filter projects">
        <div className="filters__row">
          <span className="label stone filters__label">Client</span>
          <ul>{clientFilters.map((f) => <li key={f.id} data-koi-avoid=""><button type="button" className="chip label" aria-pressed={client === f.id} onClick={() => setClient(f.id)}>{client === f.id ? <Dot /> : null}{f.label}</button></li>)}</ul>
        </div>
        <div className="filters__row">
          <span className="label stone filters__label">Shows</span>
          <ul>{tagFilters.map((f) => <li key={f.id} data-koi-avoid=""><button type="button" className="chip label" aria-pressed={tag === f.id} onClick={() => setTag(tag === f.id ? null : f.id)}>{tag === f.id ? <Dot /> : null}{tagLabels[f.id]}</button></li>)}</ul>
        </div>
        <p className="label stone filters__count" aria-live="polite" aria-atomic="true" data-koi-avoid="">{pad(shown.length)} of {pad(rows.length)}</p>
      </div>
      <div className="work-catalogue grid-12">
        <ol className="work-list">
          {shown.map((row) => {
            return <li key={row.slug} className="work-row" data-koi-avoid="">
              <Link className="work-row__link" href={`/work/${row.slug}`} onPointerEnter={() => setPreview(row)} onFocus={() => setPreview(row)}>
                <KanjiNumber className="work-row__index" value={row.index} />
                <h2 className="work-row__name t-name" data-koi-avoid="">{row.name}</h2>
                <p className="work-row__meta label" data-koi-avoid=""><span>{row.years}</span>{row.client ? <span className="work-row__client stone"> · {row.client}</span> : null}</p>
                <p className="work-row__label t-body stone" data-koi-avoid="">{row.label}</p>
                <span className="work-row__thumbnail"><InkPlate plate={`project-${row.slug}`} fit="cover" focus={paintings[row.slug]} /></span>
              </Link>
            </li>
          })}
        </ol>
        <aside className="work-preview" aria-label="Project preview">
          {preview ? <TallFrame href={`/work/${preview.slug}`} label={preview.name} slug={preview.slug} className="work-preview__frame" key={preview.slug} /> : null}
          <div className="work-preview__rest" data-koi-anchor="" data-koi-size="22" aria-hidden="true" />
        </aside>
        <PagePathPoint x={67.4} y={3.5} phone={[70, 3]} at={0.5} atPhone={0.5} size={20} sizePhone={25} />
        <PagePathPoint x={55} y={12.7} at={0.5} />
        {[23, 38, 53, 68, 83, 96].map((y, i) => <PagePathPoint key={y} x={i % 2 ? 55 : 53.3} y={y} phone={[i % 2 ? 30 : 70, y]} at={0.5} atPhone={0.5} />)}
        {shown.length === 0 ? <p className="label stone work-empty" data-koi-avoid="">No projects match both filters.</p> : null}
      </div>
    </>
  )
}
