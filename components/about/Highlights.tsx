import { Inscription } from '@/components/jp/Inscription'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Strip, Strips } from '@/components/leaf/Strips'
import { KOI_PATHS } from '@/components/page/paths'
import { highlights } from '@/content/record'

/** The recorded career highlights as four hanging strips, each with its inscription, the cat under the last. */
export function Highlights() {
  return (
    <Leaf id="highlights" kind="strips" className="leaf--highlights">
      <LeafArt plate="paint-cat" anchor="br" width={250} phone={150} />
      <LeafMark id="highlights" title="Highlights" number={1} />
      <Strips as="ol">
        {highlights.map((highlight, index) => <Strip key={highlight} number={index + 1}><Lines className="strip__lead">{highlight}</Lines><Inscription className="strip__inscription" plate={`long-highlight-${index + 1}`} cell={15} window={[0.94, 0.5]} /></Strip>)}
      </Strips>
      <LeafKoi spots={KOI_PATHS.about.highlights} rest={{ x: 64, y: 87, phone: [24, 96] }} />
    </Leaf>
  )
}
