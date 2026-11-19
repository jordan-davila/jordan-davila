import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Strip, Strips } from '@/components/leaf/Strips'

const CHECKS = [
  ['Page addresses sent to ad platforms', 'Booking pages and condition pages whose address is sent to Google Ads, Meta or Microsoft Ads.'],
  ['Session recorders on sensitive pages', 'Hotjar, Microsoft Clarity and FullStory.'],
  ['Tracking before consent', 'Tracking that starts before the cookie banner choice.'],
  ['Booking forms people can use', 'Forms that screen readers can’t use. WCAG 2.1 AA is the standard.'],
]

/** Original healthcare checks copy as four hanging strips, the crane at the foot. */
export function Checks() {
  return (
    <Leaf id="checks-title" kind="strips" className="leaf--hc-checks">
      <LeafArt plate="paint-crane" anchor="br" width={230} phone={150} />
      <LeafMark id="checks-title" title="What I check" number={2} />
      <Strips>
        {CHECKS.map(([title, text], i) => <Strip key={title} number={i + 1} title={title}>{text}</Strip>)}
      </Strips>
      <p className="note label" data-koi-avoid="">HHS moved its web accessibility deadline to May 11, 2027 for practices with 15 or more employees that take Medicaid or other HHS funds.</p>
      <LeafKoi spots={[]} rest={{ x: 55, y: 90, phone: [30, 97] }} />
    </Leaf>
  )
}
