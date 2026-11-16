import type { ReactNode } from 'react'
import { KanjiNumber } from '@/components/jp/KanjiNumber'

type Props = { id: string; title: string; children: ReactNode; number?: number }

/** A numbered editorial band without a stacking context around its contents. */
export function PageSection({ id, title, children, number }: Props) {
  return <section aria-labelledby={id} className="wall grid-12">
    <h2 id={id} className="wall__label label">{number ? <KanjiNumber value={number} /> : null}{title}</h2>
    <div className="wall__text">{children}</div>
  </section>
}
