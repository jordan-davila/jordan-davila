import { CheckList } from '@/components/ui/CheckList'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { PageSection as Section } from '@/components/page/PageSection'

/** The six checks with their original proof links. */
export function Checks() {
  return (
    <Section id="about-checks" title="What I check" koi={<PathSpots spots={KOI_PATHS.about.checks} />}>
      <CheckList proof />
    </Section>
  )
}
