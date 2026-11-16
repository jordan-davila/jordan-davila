import { PageSection as Section } from '@/components/page/PageSection'
import { aiPractice } from '@/content/record'

/** The original account of daily AI practice. */
export function AIPractice() {
  return (
    <Section id="ai-practice" title="How I work with AI">
      <p className="lead" data-koi-avoid="">{aiPractice}</p>
    </Section>
  )
}
