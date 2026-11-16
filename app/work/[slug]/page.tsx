import { Reveal } from '@/components/page/Reveal'
import { ProjectDoor } from '@/components/work/ProjectDoor'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CaseStudy } from '@/components/work/CaseStudy'
import { Entry } from '@/components/work/Entry'
import { NextProject } from '@/components/work/NextProject'
import { ProjectHeader } from '@/components/work/ProjectHeader'
import { ProjectMedia } from '@/components/work/ProjectMedia'
import { ProjectResources } from '@/components/work/ProjectResources'
import { Story } from '@/components/work/Story'
import { diageoNote, getProject, nextProject, projects } from '@/content/projects'
import { stillAlt } from '@/content/stills'
import { mediaItems } from '@/lib/media'

type Props = { params: Promise<{ slug: string }> }

/** Unknown slugs return a 404 instead of rendering on demand. */
export const dynamicParams = false

/** All 24 project routes are generated at build time. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

/** Project metadata comes directly from the original content. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug)
  if (!project) notFound()
  return { title: project.name, description: project.what }
}

/** One template for all three tiers: header, text, media, stack, links and the next project. */
export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug)
  if (!project) notFound()
  const media = mediaItems(project)
  const next = nextProject(project.slug)
  const alts = stillAlt[project.slug] ?? []
  const stills = [
    ...(project.media.kind === 'stills'
      ? media.slice(1).map((m, i) => ({ ...m, alt: alts[i + 1] ?? project.name }))
      : []),
    ...project.gallery.map((g) => ({ kind: 'image' as const, src: g.src, w: g.w, h: g.h, alt: g.alt })),
  ]
  return (
    <article data-tier={project.tier} className="page inner-page project">
      <ProjectHeader project={project} total={projects.length} />
      {media[0] ? <ProjectDoor index={project.index} item={media[0]} alt={alts[0] ?? project.name} /> : null}
      <div className="project__body grid-12">
        <ProjectResources project={project} note={project.category === 'diageo' ? diageoNote : null} />
        <Reveal className="project__copy">
        {project.tier === 'case' && project.study ? (
          <CaseStudy study={project.study} />
        ) : project.tier === 'story' && project.story ? (
          <Story story={project.story} />
        ) : (
          <Entry project={project} />
        )}
        <ProjectMedia
          title={project.name}
          stills={stills}
          recording={project.media.kind === 'clip' ? project.media.clip : null}
        />
        </Reveal>
      </div>
      <NextProject project={next} />
    </article>
  )
}
