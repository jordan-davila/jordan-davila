import type { ReactNode } from 'react'
import { KanjiNumber } from '@/components/jp/KanjiNumber'

type Props = { id: string; title: string; children: ReactNode; number?: number; headingClass?: string; koi?: ReactNode }

/** A numbered editorial band without a stacking context around its contents. */
export function PageSection({ id, title, children, number, headingClass = 'label', koi }: Props) {
  return <section aria-labelledby={id} className="wall grid-12">
    <h2 id={id} className={`wall__label ${headingClass}`} data-koi-avoid="">{number ? <KanjiNumber value={number} /> : null}{title}</h2>
    <div className="wall__text" data-koi-avoid="">{children}</div>
    {koi}
  </section>
}
