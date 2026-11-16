import type { ElementType, ReactNode } from 'react'

type Props = { children: ReactNode; as?: ElementType; soft?: boolean; className?: string; id?: string }

/** Label capitals: Roobert 500, 11px, tracked. */
export function Label({ children, as: Tag = 'span', soft, className, id }: Props) {
  return (
    <Tag id={id} className={['label', soft ? 'stone' : '', className].filter(Boolean).join(' ')}>
      {children}
    </Tag>
  )
}
