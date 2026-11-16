import { InkPlate } from '@/components/Plate'

/** A decorative painting beneath the koi in its original page-art box. */
export function PageArt({ name, className = '' }: { name: 'stones' | 'crane' | 'ridge-far' | 'ridge-near' | 'cat'; className?: string }) {
  return <InkPlate plate={`paint-${name}`} className={`page-art koi-under ${className}`} layer="under" reveal="enter" />
}
