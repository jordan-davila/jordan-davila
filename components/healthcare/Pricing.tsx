import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Strip, Strips } from '@/components/leaf/Strips'

const TERMS = [
  ['The first check is free', 'The finding in my email, with screenshots and the captured requests.'],
  ['Quoted for your site', 'Audits and fixes are quoted after that check.'],
  ['Payment', 'Half up front and half on delivery.'],
  ['Not included', 'Legal advice, BAA tool subscriptions (the practice pays the vendor), PDF forms (quoted per document), changes inside third-party booking tools, and new copywriting or photos.'],
]

/** Original healthcare pricing copy as four hanging strips under the plum branch. */
export function Pricing() {
  return (
    <Leaf id="pricing-title" anchor="healthcare-pricing" kind="strips" className="leaf--hc-pricing">
      <LeafArt plate="leaf-plum" anchor="tr" width={480} phone={250} />
      <LeafMark id="pricing-title" title="Pricing" number={4} caption="Flat fees, agreed before any work starts." />
      <Strips>
        {TERMS.map(([title, text]) => <Strip key={title} title={title}>{text}</Strip>)}
      </Strips>
      <LeafKoi spots={[]} rest={{ x: 40, y: 90, phone: [80, 97] }} />
    </Leaf>
  )
}
