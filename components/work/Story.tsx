import type { Story as StoryContent } from '@/content/types'
import { Statement } from './Statement'
import { Steps } from './Steps'

/** A project story as leaves: the site, what I built, and the highlights as named strips. */
export function Story({ story }: { story: StoryContent }) {
  return (
    <>
      <Statement id="site" title="The site" number={1} text={story.site} side="left" turn={0} />
      <Statement id="built" title="What I built" number={2} text={story.built} side="right" turn={1} />
      {story.highlights.length ? <Steps id="highlights" title="Highlights" number={3} items={story.highlights} names /> : null}
    </>
  )
}
