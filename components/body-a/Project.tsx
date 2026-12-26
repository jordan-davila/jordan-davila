import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { NIGHT_PROJECTS, projectPainting } from '@/components/page/paintings'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BleedMedia } from '@/components/work/BleedMedia'
import { NightGround } from '@/components/work/NightGround'
import { paintings } from '@/content/paintings'
import { clientFilters, diageoNote, nextProject, tagLabels } from '@/content/projects'
import { stillAlt } from '@/content/stills'
import type { Project as ProjectContent } from '@/content/types'
import { mediaItems } from '@/lib/media'
import { Chapter, Facts, Rise, StaggerTitle } from './Chapter'
import { ChapterIndex } from './ChapterIndex'
import { A_CROPS, cropFocusY } from './crops'
import { Entrances } from './Entrances'
import { Hero } from './Hero'
import { KoiPoint } from './KoiPoint'

const NEXT_SHARE = 0.56

type Part = { id: string; title: string; hidden?: boolean; accent?: boolean; className?: string; body: ReactNode }

/** A paragraph of a chapter: short ones as a centred statement, long ones in the reading column. */
function Passage({ text }: { text: string }) {
  return text.length <= 150 ? <Rise as="p" className="a-statement">{text}</Rise> : <Rise className="a-copy"><p>{text}</p></Rise>
}

/** A numbered list in the reading column. */
function Rows({ items }: { items: string[] }) {
  return <Rise as="ol" className="a-rows">{items.map((item) => <li key={item}>{item}</li>)}</Rise>
}

/** Body version A of a project page: the painting alone on top, the record on paper under it, every part of the page as a centred chapter, then the two offers and the next project. */
export function Project({ project }: { project: ProjectContent }) {
  const media = mediaItems(project)
  const item = media[0]
  const alts = stillAlt[project.slug] ?? []
  const stills = [
    ...(project.media.kind === 'stills' ? media.slice(1).map((m, i) => ({ ...m, alt: alts[i + 1] ?? project.name })) : []),
    ...project.gallery.map((g) => ({ kind: 'image' as const, src: g.src, small: g.small, w: g.w, h: g.h, alt: g.alt })),
  ]
  const night = NIGHT_PROJECTS.includes(project.slug)
  const next = nextProject(project.slug)
  const focus = paintings[project.slug] ?? [0.5, 0.5]
  const nextCrop = A_CROPS[next.slug] ?? { at: paintings[next.slug] ?? [0.5, 0.5], share: 1 }
  const art = projectPainting(project.slug, project.index, focus[0])
  const crop = A_CROPS[project.slug] ?? { at: [focus[0], 0.5] as [number, number], share: 1 }
  const facts: (readonly [string, string])[] = [
    ['Role', project.role],
    ['Years', project.years],
    ...(project.client ? [['Client', project.client] as const] : []),
    ...(project.stack.length ? [['Stack', project.stack.join(', ')] as const] : []),
  ]
  const note = project.category === 'diageo' && !project.tags.includes('ai') ? diageoNote : null
  const links = project.links.length ? (
    <Rise className="a-out">
      {item ? <h3 className="a-out__label">Links</h3> : null}
      <ul className="a-out__list">{project.links.map((link) => <li key={link.href}><ArrowLink href={link.href} direction="out">{link.label}</ArrowLink></li>)}</ul>
    </Rise>
  ) : null
  const study = project.tier === 'case' ? project.study : undefined
  const story = project.tier === 'story' ? project.story : undefined
  const lead = project.what.toLowerCase()
  const record = project.record.filter((paragraph) => !lead.includes(paragraph.toLowerCase()))

  const parts: Part[] = [
    {
      id: 'shows',
      title: project.tags.length ? 'What it shows' : 'Facts',
      hidden: !project.tags.length,
      body: (
        <>
          {project.tags.length ? <Rise as="ul" className="a-statement a-shows">{project.tags.map((tag) => <li key={tag}>{tagLabels[tag]}</li>)}</Rise> : null}
          {note ? <p className="a-note">{note}</p> : null}
          <Facts items={facts} />
        </>
      ),
    },
  ]
  if (item) {
    const ratio = Math.max(item.w / item.h, 0.8)
    parts.push({
      id: 'recorded',
      title: 'The site, recorded',
      className: 'a-chapter--media',
      body: (
        <>
          <div className="a-media" data-a-bleed=""><BleedMedia className="a-media__frame" frame={{ aspectRatio: String(ratio), '--a-ratio': ratio } as CSSProperties} item={item} alt={alts[0] ?? project.name} index={project.index + 2} focus={item.h > item.w * 1.2 ? [0.5, 0] : undefined} /></div>
          {links}
        </>
      ),
    })
  } else if (links) parts.push({ id: 'links', title: 'Links', body: links })

  if (study) {
    if (study.problem) parts.push({ id: 'problem', title: 'Problem', body: <Passage text={study.problem} /> })
    if (study.constraints) parts.push({ id: 'constraints', title: 'Constraints', body: <Passage text={study.constraints} /> })
    ;(study.sections ?? []).filter((section) => section.text).forEach((section, index) => parts.push({ id: `study-section-${index + 1}`, title: section.label, body: <Passage text={section.text} /> }))
    if (study.did.length) parts.push({ id: 'did', title: 'What I did', body: <Rows items={study.did} /> })
    if (study.result) {
      parts.push({
        id: 'result',
        title: 'Result',
        accent: true,
        body: (
          <>
            <Rise as="p" className="a-statement">{study.result}</Rise>
            {project.slug === 'zacapa-rum' ? <span className="a-stamp" aria-hidden="true"><InkPlate plate="stamp-passed" tone="vermilion" window={[0.96, 0.78]} /></span> : null}
          </>
        ),
      })
    }
  } else if (story) {
    parts.push({ id: 'site', title: 'The site', body: <Passage text={story.site} /> })
    parts.push({ id: 'built', title: 'What I built', body: <Passage text={story.built} /> })
  } else {
    if (record.length) parts.push({ id: 'overview', title: 'Overview', body: record.length > 1 ? <Rise className="a-copy">{record.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Rise> : <Passage text={record[0]} /> })
    if (project.built.length) parts.push({ id: 'built', title: 'What I built', body: <Rows items={project.built} /> })
  }
  if (project.tier !== 'entry' && record.length) parts.push({ id: 'record', title: 'On record', body: <Rows items={record} /> })
  if (stills.length) {
    parts.push({
      id: 'media',
      title: 'Media',
      className: 'a-chapter--media',
      body: (
        <ol className="a-stills">
          {stills.map((still, index) => (
            <li key={still.src}>
              <figure className="a-media" data-a-bleed="">
                <div className={`a-media__frame${still.h >= still.w ? ' a-media__frame--tall' : ''}`} style={{ aspectRatio: `${still.w} / ${still.h}`, '--a-ratio': still.w / still.h } as CSSProperties}><BleedMedia item={still} alt="" index={index + 1} /></div>
                <figcaption className="a-media__caption">{still.alt}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
      ),
    })
  }
  const shown = parts.filter((part) => !part.hidden)

  return (
    <article data-tier={project.tier} className={`page inner-page body-a a-page a-page--project${night ? ' project--night ink-on-night' : ''}`} data-tone={night ? 'night' : undefined}>
      {night ? <NightGround /> : null}
      <Entrances />
      <Hero
        far={art.far}
        near={art.near}
        focus={[focus[0], cropFocusY(crop)]}
        crop={{ at: crop.at, share: 1 }}
        centerpiece
        night={night}
        sun={art.sun}
        sunPhone={art.sunPhone}
        sunAt={art.far === 'paint-audits-far' || art.far === 'paint-ridge-far' ? [77, 24] : [70, 30]}
        mark={<InkPlate plate={`num-${project.index}`} reveal="load" delay={0.6} duration={1.2} />}
        label={<>{project.client ?? clientFilters.find((filter) => filter.id === project.category)?.label ?? project.category} · {project.years}</>}
        title={project.name}
        lines={{ mark: project.index <= 10 ? 1 : project.index <= 20 ? 2 : 3, lead: Math.ceil(project.what.length / 58) }}
        lead={<p>{project.what}</p>}
        koi={{ from: [26, 42], to: [76, 82], heading: 22 }}
      />
      <div className="a-body">
        <ChapterIndex items={shown.map(({ id, title }) => ({ id, title }))} />
        {parts.map((part) => (
          <Chapter key={part.id} id={part.id} title={part.title} number={shown.indexOf(part) + 1} hidden={part.hidden} accent={part.accent} className={part.className}>
            {part.body}
          </Chapter>
        ))}
        <div className="a-offer">
          <Rise as="p" className="a-note">
            What I build for your business: <Link className="a-more" href="/sites">Sites</Link><span aria-hidden="true"> · </span><Link className="a-more" href="/ai-agents">AI agents</Link>
          </Rise>
        </div>
        <nav aria-label="Next project" className="a-next">
          <span className="a-close__stem" aria-hidden="true" />
          <p className="a-next__kicker">Next · <KanjiNumber value={next.index} className="a-next__number" /></p>
          <p className="a-next__name">
            <Link className="a-next__link" href={`/work/${next.slug}`}>
              <span className="a-next__art" aria-hidden="true"><InkPlate plate={`project-${next.slug}`} layer="over" reveal="enter" fit="cover" focus={[nextCrop.at[0], cropFocusY({ at: nextCrop.at, share: NEXT_SHARE })]} style={{ aspectRatio: 'auto' }} /></span>
              <StaggerTitle as="span" title={next.name} />
            </Link>
          </p>
          <p className="a-next__label">{next.label}</p>
          <KoiPoint x={90} y={40} at={0.5} size={13} />
        </nav>
      </div>
    </article>
  )
}
