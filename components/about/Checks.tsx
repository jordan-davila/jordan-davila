import { CheckList } from '@/components/ui/CheckList'
import { PageSection as Section } from '@/components/page/PageSection'

/** The six checks with their original proof links. */
export function Checks() {
  return (
    <Section id="about-checks" title="What I check">
      <CheckList proof />
    </Section>
  )
}
