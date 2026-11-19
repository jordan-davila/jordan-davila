import Link from 'next/link'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { Lines } from '@/components/leaf/Lines'
import { Rule } from '@/components/leaf/Rule'
import { Actions } from './Actions'

/** Original healthcare contact copy as the closing seal leaf, bamboo at the edge. */
export function Contact() {
  return (
    <Leaf id="hc-book" kind="seal" side="centre" className="leaf--book">
      <LeafArt plate="leaf-bamboo" anchor="br" width={560} phone={250} />
      <Rule />
      <Lines as="h2" id="hc-book" className="leaf__seal-line">Let’s look at the finding.</Lines>
      <Lines className="leaf__lead">Start with a free check of the finding in your email.</Lines>
      <div className="leaf__actions" data-leaf-rise=""><Actions large /></div>
      <p className="label stone" data-koi-avoid="">This service isn’t legal advice.</p>
      <p className="label" data-koi-avoid=""><Link href="/work/site-audits" prefetch={false} className="underline-link">Site Audits</Link></p>
      <LeafKoi spots={[]} rest={{ x: 20, y: 55, phone: [40, 88], sizePhone: 26 }} />
    </Leaf>
  )
}
