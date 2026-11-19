'use client'

import { useState } from 'react'
import { IndexRow, IndexRows } from '@/components/leaf/IndexRows'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { Rule } from '@/components/leaf/Rule'
import { KOI_PATHS } from '@/components/page/paths'
import { Dot } from '@/components/ui/Dot'
import type { Category, Filter, ProjectEntry, Tag } from '@/content/types'
import { pad } from '@/lib/format'

type Row = ProjectEntry & { client: string | null }
type ClientId = 'all' | Exclude<Category, 'thorium'>
type Props = { rows: Row[]; clientFilters: Filter<ClientId>[]; tagFilters: Filter<Tag>[]; tagLabels: Record<Tag, string> }

/** The filterable work catalogue as one full-width index leaf: each row's painting floats beside the pointer, and the koi keeps the empty channel between the columns. */
export function WorkIndex({ rows, clientFilters, tagFilters, tagLabels }: Props) {
  const [client, setClient] = useState<ClientId>('all')
  const [tag, setTag] = useState<Tag | null>(null)
  const shown = rows.filter((row) => (client === 'all' || row.category === client) && (!tag || row.tags.includes(tag)))
  return (
    <Leaf kind="index" wide className="leaf--work">
      <LeafArt plate="leaf-geese" anchor="tr" width={560} phone={240} />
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
      {shown.length ? (
        <IndexRows className="index-rows--river">
          {shown.map((row) => <IndexRow key={row.slug} heading="h2" number={row.index} when={row.years} name={row.name} meta={row.label} place={row.client ?? undefined} href={`/work/${row.slug}`} preview={`project-${row.slug}`} thumb />)}
        </IndexRows>
      ) : (
        <>
          <Rule />
          <p className="label stone work-empty" data-koi-avoid="">No projects match both filters.</p>
        </>
      )}
      <LeafKoi spots={KOI_PATHS.work.index} />
      {[16, 38, 60, 82, 97].map((y) => <LeafKoi key={y} spots={[]} rest={{ x: 79.3, y, phone: [86, y], size: 20, heading: 180 }} />)}
    </Leaf>
  )
}
