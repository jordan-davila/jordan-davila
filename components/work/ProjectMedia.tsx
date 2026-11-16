import { BleedMedia } from './BleedMedia'
import type { MediaItem } from '@/lib/media'

type Still = MediaItem & { alt: string }

/** Further stills with captions, and the link to the full recording. */
export function ProjectMedia({ stills }: { stills: Still[] }) {
  if (!stills.length) return null
  return (
    <section aria-labelledby="media" className="project-media">
      <h2 id="media" className="wall__label t-name" data-koi-avoid="">
        Media
      </h2>
      {stills.length ? (
        <ol className="still-run">
          {stills.map((still, index) => (
            <li key={still.src} className="still-run__item" data-koi-avoid="">
              <figure>
                <BleedMedia item={still} alt="" index={index + 1} />
                <figcaption className="label stone" data-koi-avoid="">{still.alt}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
      ) : null}

    </section>
  )
}
