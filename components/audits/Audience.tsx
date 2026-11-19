import Link from 'next/link'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Strip, Strips } from '@/components/leaf/Strips'
import { KOI_PATHS } from '@/components/page/paths'

/** The audits audience as three hanging strips beside the mountain. */
export function Audience() {
  return (
    <Leaf id="audit-who" kind="strips" wide={false} className="leaf--audience">
      <LeafArt plate="leaf-mountain" anchor="bl" width={680} phone={300} />
      <LeafMark id="audit-who" title="Who it’s for" number={2} />
      <Strips>
        <Strip number={1}><Lines className="strip__lead">Spirits and beverage brands</Lines></Strip>
        <Strip number={2}><Lines className="strip__lead"><Link href="/healthcare" prefetch={false}>Medical groups</Link></Lines></Strip>
        <Strip number={3}><Lines className="strip__lead">Other regulated businesses</Lines></Strip>
      </Strips>
      <LeafKoi spots={KOI_PATHS.audits.audience} rest={{ x: 72, y: 72, phone: [78, 96] }} />
    </Leaf>
  )
}
