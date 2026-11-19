import type { CSSProperties } from 'react'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Band } from '@/components/leaf/Band'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import type { Project } from '@/content/types'
import type { MediaItem } from '@/lib/media'
import { BleedMedia } from './BleedMedia'

type Props = { project: Project; item: MediaItem | undefined; alt: string }

/** The proof leaf: the recording across a wash band with its links beside it, or the links alone when nothing was recorded. */
export function ProjectRecording({ project, item, alt }: Props) {
  const links = project.links.length ? (
    <div className="precorded__links" data-koi-avoid="">
      {item ? <h3 className="precorded__links-label label" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">Links</span></span></h3> : null}
      <ul className="precorded__list" role="list">{project.links.map((link) => <li key={link.href} data-leaf-rise=""><ArrowLink href={link.href} direction="out">{link.label}</ArrowLink></li>)}</ul>
    </div>
  ) : null
  const full = project.media.kind === 'clip' ? <p className="precorded__full" data-koi-avoid="" data-leaf-rise=""><a href={project.media.clip}>The full recording of {project.name} (MP4)</a></p> : null
  if (!item && !links && !full) return null
  if (!item) {
    return (
      <Leaf id="links" kind="index" className="pleaf plinks">
        <LeafMark id="links" title="Links" />
        {links}
        <LeafArt plate="tex-wash-b" anchor="r" width={620} phone={260} tone="soft" /><PathSpots spots={KOI_PATHS.project.links} />
      </Leaf>
    )
  }
  const tall = item.h > item.w * 1.2
  const boxy = item.kind === 'image' && !tall && item.w < item.h * 1.4
  return (
    <Leaf id="recorded" kind="band" className={`pleaf precorded${boxy ? ' precorded--boxy' : ''}`}>
      <LeafMark id="recorded" title="The site, recorded" />
      <Band className="precorded__band"><div className="precorded__frame" style={boxy ? { '--media-ratio': item.w / item.h } as CSSProperties : undefined}><BleedMedia item={item} alt={alt} index={project.index} className="precorded__media" focus={tall ? [0.5, 0] : undefined} /></div></Band>
      {links || full ? <div className="precorded__side">{links}{full}</div> : null}<PathSpots spots={KOI_PATHS.project.recorded} />
    </Leaf>
  )
}
