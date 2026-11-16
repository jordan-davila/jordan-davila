import { ProjectRows } from './ProjectRows'
import { PageSection as Section } from '@/components/page/PageSection'
import type { Story as StoryContent } from '@/content/types'

/** The site, what I built and the original story highlights. */
export function Story({ story }: { story: StoryContent }) {
  return (
    <>
      <Section headingClass="t-name" id="site" title="The site" number={1}>
        <p className="t-lead" data-koi-avoid="">{story.site}</p>
      </Section>
      <Section headingClass="t-name" id="built" title="What I built" number={2}>
        <p className="t-lead" data-koi-avoid="">{story.built}</p>
      </Section>
      {story.highlights.length ? (
        <Section headingClass="t-name" id="highlights" title="Highlights" number={3}>
          <ProjectRows items={story.highlights} />
        </Section>
      ) : null}
    </>
  )
}
