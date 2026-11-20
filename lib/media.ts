import type { Project } from '@/content/types'

/** One image or clip to show for a project. */
export type MediaItem =
  | { kind: 'video'; src: string; poster: string; w: number; h: number }
  | { kind: 'image'; src: string; small?: string; w: number; h: number }

/** The project's clip, or its stills in file order, or nothing. */
export function mediaItems(project: Pick<Project, 'media'>): MediaItem[] {
  const m = project.media
  if (m.kind === 'clip') return [{ kind: 'video', src: m.clip, poster: m.poster, w: m.w, h: m.h }]
  if (m.kind === 'stills')
    return m.items.map((s) => ({ kind: 'image', src: s.src, small: s.small, w: s.w, h: s.h }))
  return []
}
