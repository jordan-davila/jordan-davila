import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'

/** Original healthcare evidence copy as a statement leaf under geese. */
export function Evidence() {
  return (
    <Leaf id="evidence-title" kind="statement" className="leaf--evidence">
      <LeafArt plate="leaf-geese" anchor="tr" width={620} phone={280} />
      <LeafMark id="evidence-title" title="Start with the evidence. The first check is free." number={1} />
      <Lines className="leaf__statement">If you came from my email, I’ll check that finding with you. You get screenshots and the captured requests so you can see what the website sends.</Lines>
      <LeafKoi spots={[]} rest={{ x: 80, y: 80, phone: [78, 95] }} />
    </Leaf>
  )
}
