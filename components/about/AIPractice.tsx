import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { PageSection as Section } from '@/components/page/PageSection'
import { aiPractice } from '@/content/record'

/** The original account of daily AI practice. */
export function AIPractice() {
  return (
    <Section id="ai-practice" title="How I work with AI" koi={<PathSpots spots={KOI_PATHS.about.ai} />}>
      <p className="lead" data-koi-avoid="">{aiPractice}</p>
    </Section>
  )
}
