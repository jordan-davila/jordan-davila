import { InkPlate } from '@/components/Plate'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Rule } from '@/components/leaf/Rule'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'

/** The record as an index leaf: numbered full-width rows on hairlines. */
export function ProjectRows({ items }: { items: string[] }) {
  return (
    <Leaf id="record" kind="index" wide className="pleaf precord">
      <LeafMark id="record" title="On record" /><PathSpots spots={KOI_PATHS.project.strips} />
      <div className="index-rows precord__rows">
        <ol className="index-rows__list" role="list">
          {items.map((item, index) => (
            <li key={item} className="index-row precord__row">
              <Rule />
              <div className="index-row__cells">
                <span className="index-row__number"><InkPlate plate={`num-${index + 1}`} layer="over" reveal="enter" window={[0.98, 0.72]} /><span className="visually-hidden">{index + 1}</span></span>
                <Lines className="precord__text">{item}</Lines>
              </div>
            </li>
          ))}
        </ol>
        <Rule />
      </div>
    </Leaf>
  )
}
