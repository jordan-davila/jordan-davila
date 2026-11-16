import { PageSection as Section } from '@/components/page/PageSection'
import type { Story as StoryContent } from '@/content/types'

/** The site, what I built and the original story highlights. */
export function Story({ story }: { story: StoryContent }) {
  return (
    <>
      <Section id="site" title="The site">
        <p>{story.site}</p>
      </Section>
      <Section id="built" title="What I built">
        <p>{story.built}</p>
      </Section>
      {story.highlights.length ? (
        <Section id="highlights" title="Highlights">
          <ul className="dash-list">
            {story.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  )
}
