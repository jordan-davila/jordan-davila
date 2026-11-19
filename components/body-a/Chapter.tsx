import type { ElementType, ReactNode } from 'react'
import { KoiPoint } from './KoiPoint'
import { roman, stagger } from './text'

type TitleProps = { id?: string; title: string; as?: ElementType; className?: string }

/** A title in spaced capitals on word-preserving staggered centred lines. */
export function StaggerTitle({ id, title, as: Tag = 'h2', className = '' }: TitleProps) {
  const lines = stagger(title)
  return (
    <Tag id={id} className={`a-title ${className}`} data-lines={lines.length} data-long={lines.some((line) => line.length > 9) ? '' : undefined}>
      {lines.map((line, i) => <span key={line + i} className="a-title__line">{line}{i < lines.length - 1 ? ' ' : ''}</span>)}
    </Tag>
  )
}

type Props = { id: string; title: string; number?: number; accent?: boolean; hidden?: boolean; className?: string; children: ReactNode }

/** One chapter: the hairline stem, its numeral, the staggered title, the vermilion mark, then the body; it also carries the koi's point in the right margin. */
export function Chapter({ id, title, number, accent, hidden, className = '', children }: Props) {
  return (
    <section id={`chapter-${id}`} className={`a-chapter ${className}`} aria-labelledby={id} data-a-chapter={hidden ? undefined : ''}>
      {hidden ? <h2 id={id} className="visually-hidden">{title}</h2> : (
        <header className={`a-head${accent ? ' a-head--accent' : ''}`} data-a-head="">
          <span className="a-head__stem" aria-hidden="true" />
          {number ? <span className="a-head__numeral" aria-hidden="true">{roman(number)}</span> : null}
          <StaggerTitle id={id} title={title} />
          <span className="a-head__mark" aria-hidden="true" />
        </header>
      )}
      {children}
      <KoiPoint x={90} y={50} at={0.5} size={13} />
    </section>
  )
}

/** A block of chapter body that rises in on entry. */
export function Rise({ as: Tag = 'div', className, children }: { as?: ElementType; className?: string; children: ReactNode }) {
  return <Tag className={className} data-a-rise="">{children}</Tag>
}

/** Facts as centred "label / value" lines. */
export function Facts({ items, className = '' }: { items: (readonly [string, ReactNode])[]; className?: string }) {
  return (
    <dl className={`a-facts ${className}`} data-a-rise="">
      {items.map(([label, value]) => (
        <div key={label} className="a-fact">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
