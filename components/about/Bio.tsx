import { Inscription } from '@/components/jp/Inscription'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { Lines } from '@/components/leaf/Lines'
import { KOI_PATHS } from '@/components/page/paths'
import { person } from '@/content/person'
import { PortraitHero } from './PortraitHero'

/** The portrait opening with the bio's first paragraph, then the rest of the biography as a statement leaf under geese. */
export function Bio() {
  return (
    <>
      <PortraitHero />
      <Leaf kind="statement" className="leaf--bio">
        <LeafArt plate="leaf-geese" anchor="tr" width={700} phone={230} />
        {person.bio.slice(1).map((paragraph, i) => <Lines key={paragraph} className={i ? 'leaf__lead' : 'leaf__statement'}>{paragraph}</Lines>)}
        <Inscription className="leaf__inscription" plate="long-bio2" cell={21} />
        <LeafKoi spots={KOI_PATHS.about.bio} rest={{ x: 58, y: 82, phone: [78, 95] }} />
      </Leaf>
    </>
  )
}
