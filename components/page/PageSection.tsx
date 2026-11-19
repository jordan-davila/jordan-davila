import type { ReactNode } from 'react'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafMark } from '@/components/leaf/LeafMark'

type Props = { id: string; title: string; children: ReactNode; number?: number; koi?: ReactNode }

/** A titled section as a leaf: the mark beside its content. */
export function PageSection({ id, title, children, number, koi }: Props) {
  return (
    <Leaf id={id} kind="statement">
      <LeafMark id={id} title={title} number={number} />
      <div className="leaf__content" data-koi-avoid="">{children}</div>
      {koi}
    </Leaf>
  )
}
