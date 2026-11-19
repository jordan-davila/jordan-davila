import { Leaf } from '@/components/leaf/Leaf'
import { LeafMark } from '@/components/leaf/LeafMark'
import type { MediaItem } from '@/lib/media'
import { BleedMedia } from './BleedMedia'

type Still = MediaItem & { alt: string }

/** Further stills as bands: each one large on its own wash band, alternating sides, with its caption beside it. */
export function ProjectMedia({ stills }: { stills: Still[] }) {
  if (!stills.length) return null
  return (
    <Leaf id="media" kind="band" wide className="pleaf pstills">
      <LeafMark id="media" title="Media" />
      <ol className="pstills__run" role="list">
        {stills.map((still, index) => (
          <li key={still.src} className={`pstills__item pstills__item--${index % 2 ? 'right' : 'left'}${still.h >= still.w ? ' pstills__item--square' : ''}`}>
            <figure className="leaf__band pstills__band">
              <span className="leaf__wash" data-leaf-wash="" aria-hidden="true" />
              <div className="leaf__band-media pstills__media" style={{ aspectRatio: `${still.w} / ${still.h}` }}><BleedMedia item={still} alt="" index={index + 1} className="pstills__still" /></div>
              <figcaption className="pstills__caption" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{still.alt}</span></span></figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </Leaf>
  )
}
