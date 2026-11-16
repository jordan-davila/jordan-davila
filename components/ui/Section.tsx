import type { ReactNode } from 'react'

type Props = { id: string; title: string; children: ReactNode }

/** A named section set as gallery wall text: a label label beside a measured column. */
export function Section({ id, title, children }: Props) {
  return (
    <section aria-labelledby={id} className="wall">
      <h2 id={id} className="wall__label label">
        {title}
      </h2>
      <div className="wall__text">
        {children}
      </div>
    </section>
  )
}
