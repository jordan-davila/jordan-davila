import type { ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { Lines } from './Lines'
import { Rule } from './Rule'

/** L3: strips hung from one top rule, divided by vertical rules. They stack on phones. */
export function Strips({ as: Tag = 'ul', className, children }: { as?: 'ul' | 'ol'; className?: string; children: ReactNode }) {
  return (
    <div className={['strips', className].filter(Boolean).join(' ')}>
      <Rule />
      <Tag className="strips__list" role="list">{children}</Tag>
    </div>
  )
}

/** One hanging strip: its number plate, its name as an `h3`, then its text. A string is set as lines. */
export function Strip({ number, title, className, children }: { number?: number; title?: string; className?: string; children?: ReactNode }) {
  return (
    <li className={['strip', className].filter(Boolean).join(' ')}>
      <Rule vertical />
      {number ? <span className="strip__number"><InkPlate plate={`num-${number}`} layer="over" reveal="enter" window={[0.96, 0.66]} /></span> : null}
      {title ? <Lines as="h3" className="strip__title">{title}</Lines> : null}
      {typeof children === 'string' ? <Lines className="strip__text">{children}</Lines> : children}
    </li>
  )
}
