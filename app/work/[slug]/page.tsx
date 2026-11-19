import { ProjectRows } from '@/components/work/ProjectRows'
import { Reveal } from '@/components/page/Reveal'
import { PageSection } from '@/components/page/PageSection'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { ProjectDoor } from '@/components/work/ProjectDoor'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CaseStudy } from '@/components/work/CaseStudy'
import { Entry } from '@/components/work/Entry'
import { NextProject } from '@/components/work/NextProject'
import { NightGround } from '@/components/work/NightGround'
import { NIGHT_PROJECTS } from '@/components/page/paintings'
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
  const night = NIGHT_PROJECTS.includes(project.slug)
  return (
    <article data-tier={project.tier} className={`page inner-page project${night ? ' project--night ink-on-night' : ''}`} data-tone={night ? 'night' : undefined}>
      {night ? <NightGround /> : null}
      <ProjectHeader project={project} total={projects.length} />
      <div className="project-facts grid-12"><ProjectResources project={project} note={project.category === 'diageo' ? diageoNote : null} /></div>
      <section className="project-live" aria-label="Project links and recording">
        {media[0] ? <><h2 className="project-live__label t-name" data-koi-avoid="">The site, recorded</h2><ProjectDoor index={project.index} item={media[0]} alt={alts[0] ?? project.name} /></> : null}
        {project.links.length ? <div className="project-live__links" data-koi-avoid=""><h2 className="label">Links</h2><ul className="out-links">{project.links.map((link) => <li key={link.href}><ArrowLink href={link.href} direction="out">{link.label}</ArrowLink></li>)}</ul></div> : null}
        {project.media.kind === 'clip' ? <p className="project-live__recording label" data-koi-avoid=""><a href={project.media.clip}>The full recording of {project.name} (MP4)</a></p> : null}
      </section>
      <div className="project__body grid-12">
        <Reveal className="project__copy">
        {project.tier === 'case' && project.study ? (
          <CaseStudy study={project.study} passed={project.slug === 'zacapa-rum'} />
        ) : project.tier === 'story' && project.story ? (
          <Story story={project.story} />
        ) : (
          <Entry project={project} />
        )}
        {project.tier !== 'entry' && project.record.length ? <PageSection id="record" title="On record" headingClass="t-name"><ProjectRows items={project.record} /></PageSection> : null}
        </Reveal>
      </div>
      <div className="project-stills grid-12"><ProjectMedia
          stills={stills}
        /></div>
      <NextProject project={next} />
    </article>
  )
}
