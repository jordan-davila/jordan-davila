import type { MediaItem } from '@/lib/media'
import { BleedMedia } from './BleedMedia'

/** The full-width 16:10 project recording, revealed through an ink arrival map. */
export function ProjectDoor({ item, alt, index }: { item: MediaItem; alt: string; index: number }) {
  return <div className="project-door-wrap grid-12"><BleedMedia item={item} alt={alt} index={index} className="project-door" /></div>
}
