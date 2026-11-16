import { BleedMedia } from './BleedMedia'
import type { MediaItem } from '@/lib/media'

type Still = MediaItem & { alt: string }

/** Further stills with captions, and the link to the full recording. */
export function ProjectMedia({ title, stills, recording }: { title: string; stills: Still[]; recording: string | null }) {
  if (!stills.length && !recording) return null
  return (
    <section aria-labelledby="media" className="project-media">
      <h2 id="media" className="wall__label label">
        Media
      </h2>
      {stills.length ? (
        <ol className="still-run">
          {stills.map((still, index) => (
            <li key={still.src} className="still-run__item">
              <figure>
                <BleedMedia item={still} alt="" index={index + 1} />
                <figcaption className="label stone">{still.alt}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
      ) : null}
      {recording ? (
        <p className="label project-media__recording">
          <a href={recording}>The full recording of {title} (MP4)</a>
        </p>
      ) : null}
    </section>
  )
}
