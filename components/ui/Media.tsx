import type { MediaItem } from '@/lib/media'

type Props = { item: MediaItem; alt: string; className?: string; eager?: boolean }

/** A project clip (poster, muted, looping, with controls) or a still. */
export function Media({ item, alt, className, eager = false }: Props) {
  if (item.kind === 'video') {
    return (
      <video
        className={className}
        src={item.src}
        poster={item.poster}
        width={item.w}
        height={item.h}
        muted
        loop
        playsInline
        controls
        preload="none"
        aria-label={alt}
      />
    )
  }
  return (
    <img
      className={className}
      src={item.src}
      width={item.w}
      height={item.h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
