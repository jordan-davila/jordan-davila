import type { ReactNode } from 'react'

/** L5: the full-bleed pale wash band that holds media, with a caption in small capitals. */
export function Band({ caption, className, children }: { caption?: string; className?: string; children: ReactNode }) {
  return (
    <figure className={['leaf__band', className].filter(Boolean).join(' ')}>
      <span className="leaf__wash" data-leaf-wash="" aria-hidden="true" />
      <div className="leaf__band-media">{children}</div>
      {caption ? <figcaption className="leaf__band-caption label" data-koi-avoid="">{caption}</figcaption> : null}
    </figure>
  )
}
