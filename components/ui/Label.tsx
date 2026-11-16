import type { ElementType, ReactNode } from 'react'

type Props = { children: ReactNode; as?: ElementType; soft?: boolean; avoid?: boolean; className?: string; id?: string }

/** Label capitals: Roobert 500, 11px, tracked. `avoid` keeps the koi from resting under it. */
export function Label({ children, as: Tag = 'span', soft, avoid, className, id }: Props) {
  return (
    <Tag id={id} className={['label', soft ? 'stone' : '', className].filter(Boolean).join(' ')} data-koi-avoid={avoid ? '' : undefined}>
      {children}
    </Tag>
  )
}
