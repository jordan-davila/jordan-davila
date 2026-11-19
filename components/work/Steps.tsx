import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Strip, Strips } from '@/components/leaf/Strips'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'

type Props = { id: string; title: string; number: number; items: string[]; names?: boolean }

/** A strips leaf of numbered steps: each one hangs from the rule under its number plate. Short items are set as names. */
export function Steps({ id, title, number, items, names = false }: Props) {
  return (
    <Leaf id={id} kind="strips" wide className={`pleaf psteps${names ? ' psteps--names' : ''}`}>
      <LeafMark id={id} title={title} number={number} />
      <Strips as="ol" className={`psteps__strips psteps__strips--${Math.min(items.length, 5)}`}>
        {items.map((item, index) => names ? <Strip key={item} number={index + 1} title={item} /> : <Strip key={item} number={index + 1}>{item}</Strip>)}
      </Strips>
      <LeafArt plate="leaf-willow" anchor="tr" width={620} phone={300} flip={names ? undefined : 'x'} className="psteps__art" /><PathSpots spots={KOI_PATHS.project.strips} />
    </Leaf>
  )
}
