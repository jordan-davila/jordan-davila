import { InkPlate } from '@/components/Plate'
import { Lines } from './Lines'

type Props = { id: string; title: string; number?: number; caption?: string }

/** The mark that opens a leaf: the brushed number plate, a vermilion dot, the title as the leaf's `h2`, and one caption line. */
export function LeafMark({ id, title, number, caption }: Props) {
  return (
    <header className="leaf__mark">
      {number ? <span className="leaf__number"><InkPlate plate={`num-${number}`} layer="over" reveal="enter" window={[0.96, 0.7]} /></span> : null}
      <span className="leaf__dot" data-leaf-dot="" aria-hidden="true" />
      <Lines as="h2" id={id} className="leaf__title">{title}</Lines>
      {caption ? <Lines as="p" className="leaf__caption label stone">{caption}</Lines> : null}
    </header>
  )
}
