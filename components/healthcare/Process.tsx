import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Strip, Strips } from '@/components/leaf/Strips'

const STEPS = [
  ['A free evidence check', 'The finding in the email, with screenshots and captured requests.'],
  ['An audit', 'A whole-site check and a fix list.'],
  ['The fix', 'Tracking, accessibility or a rebuild, based on the audit.'],
  ['A rescan and written record', 'A record for your practice’s compliance file.'],
  ['Monitoring, if you want it', 'A monthly rescan, report and small fixes when a problem comes back.'],
]

/** Original healthcare process copy as five numbered strips under the willow. */
export function Process() {
  return (
    <Leaf id="process-title" kind="strips" className="leaf--hc-process">
      <LeafArt plate="leaf-willow" anchor="tr" flip="x" width={470} phone={250} />
      <LeafMark id="process-title" title="From finding to fix" number={3} caption="Ad tracking keeps working without health data." />
      <Strips as="ol" className="strips--dense">
        {STEPS.map(([title, text], i) => <Strip key={title} number={i + 1} title={title}>{text}</Strip>)}
      </Strips>
      <LeafKoi spots={[]} rest={{ x: 50, y: 90, phone: [80, 97] }} />
    </Leaf>
  )
}
