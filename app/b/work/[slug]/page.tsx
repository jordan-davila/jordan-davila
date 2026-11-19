import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { InkPlate } from '@/components/Plate'
import { Hero, HeroFacts } from '@/components/body-b/Hero'
import { LanePoint } from '@/components/body-b/KoiPoint'
import { Motion } from '@/components/body-b/Motion'
import { Rows, Section } from '@/components/body-b/Section'
import { NIGHT_PROJECTS, projectPainting } from '@/components/page/paintings'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BleedMedia } from '@/components/work/BleedMedia'
import { NightGround } from '@/components/work/NightGround'
import { paintings } from '@/content/paintings'
import { diageoNote, getProject, nextProject, projects, tagLabels } from '@/content/projects'
import { stillAlt } from '@/content/stills'
import { pad } from '@/lib/format'
import { mediaItems } from '@/lib/media'

type Props = { params: Promise<{ slug: string }> }

const SLUGS = ['zacapa-rum', 'galaxy-gravity']

/** Where the koi rests on each painting's crop, in % of the painting's box (desktop, then phone). */
const KOI: Record<string, { koi: [number, number]; koiPhone: [number, number]; heading: number; sun?: [number, number] }> = {
  'zacapa-rum': { koi: [36, 26], koiPhone: [30, 24], heading: 20 },
  'galaxy-gravity': { koi: [34, 24], koiPhone: [34, 24], heading: 15, sun: [0.66, 0.1] },
}

/** Only the two comparison projects exist in this version. */
export const dynamicParams = false

/** The two project routes of body version B. */
export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }))
}

/** Project metadata comes directly from the original content. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug)
  if (!project) notFound()
  return { title: project.name, description: project.what }
}

/** A project page, body version B: the facts beside the painting, then the recording and the text as ledger sections. */
export default async function ProjectPageB({ params }: Props) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project || !SLUGS.includes(slug)) notFound()
  const media = mediaItems(project)
  const item = media[0]
  const next = nextProject(project.slug)
  const alts = stillAlt[project.slug] ?? []
  const stills = [
    ...(project.media.kind === 'stills' ? media.slice(1).map((m, i) => ({ ...m, alt: alts[i + 1] ?? project.name })) : []),
    ...project.gallery.map((g) => ({ kind: 'image' as const, src: g.src, w: g.w, h: g.h, alt: g.alt })),
  ]
  const night = NIGHT_PROJECTS.includes(project.slug)
  const art = { ...projectPainting(project.slug, project.index, paintings[project.slug]?.[0]), ...KOI[project.slug] }
  const facts: [string, string][] = [
    ['Role', project.role],
    ['Years', project.years],
    ...(project.client ? [['Client', project.client] as [string, string]] : []),
    ...(project.stack.length ? [['Stack', project.stack.join(', ')] as [string, string]] : []),
  ]
  const note = project.category === 'diageo' ? diageoNote : null
  const study = project.tier === 'case' ? project.study : undefined
  const story = project.tier === 'story' ? project.story : undefined
  const sections = study?.sections?.filter((section) => section.text) ?? []
  const lead = study?.constraints ? 2 : 1
  const after = lead + (study?.sections?.length ?? 0)
  const record = project.record.filter((paragraph) => paragraph !== project.what)
  const full = project.media.kind === 'clip' ? <p className="b-copy b-recorded__full"><a className="b-link" href={project.media.clip}>The full recording of {project.name} (MP4)</a></p> : null
  const links = project.links.length ? (
    <div className="b-recorded__links">
      <h3 className="b-recorded__label">Links</h3>
      <ul className="b-recorded__list" role="list">{project.links.map((link) => <li key={link.href}><ArrowLink href={link.href} direction="out">{link.label}</ArrowLink></li>)}</ul>
    </div>
  ) : null
  return (
    <article data-tier={project.tier} className={`page inner-page body-b project${night ? ' project--night ink-on-night' : ''}`} data-tone={night ? 'night' : undefined}>
      {night ? <NightGround /> : null}
      <Hero
        title={project.name}
        scale={project.name.length > 12 ? 'long' : 'name'}
        mark={`num-${project.index}`}
        kicker={<>{project.client ?? project.category} · {project.years}</>}
        lead={<p>{project.what}</p>}
        art={art}
        night={night}
      >
        <p className="b-hero__label">{project.label}</p>
        <HeroFacts facts={facts} />
        <p className="b-hero__count"><span>{pad(project.index)}</span> <span>/ {pad(projects.length)}</span></p>
      </Hero>
      <div className="b-body">
        {project.tags.length || note ? (
          <Section id="shows" title="What it shows">
            {project.tags.length ? <ul className="b-tags" role="list">{project.tags.map((tag) => <li key={tag} className="b-tags__tag">{tagLabels[tag]}</li>)}</ul> : null}
            {note ? <p className="b-copy">{note}</p> : null}
          </Section>
        ) : null}
        {item || links || full ? (
          <Section id={item ? 'recorded' : 'links'} title={item ? 'The site, recorded' : 'Links'} className="b-sec--media">
            {item ? <div className="b-recorded__frame" style={{ aspectRatio: `${item.w} / ${item.h}` }}><BleedMedia item={item} alt={alts[0] ?? project.name} index={project.index} className="b-recorded__media" /></div> : null}
            {links}
            {full}
          </Section>
        ) : null}
        {study?.problem ? <Section id="problem" title="Problem" number={1}><p className="b-lead">{study.problem}</p></Section> : null}
        {study?.constraints ? <Section id="constraints" title="Constraints" number={2}><p className="b-copy b-copy--large">{study.constraints}</p></Section> : null}
        {sections.map((section, index) => (
          <Section key={section.label} id={`study-section-${index + 1}`} title={section.label} number={index + lead + 1}><p className="b-copy b-copy--large">{section.text}</p></Section>
        ))}
        {study?.did.length ? <Section id="did" title="What I did" number={after + 1}><Rows items={study.did.map((text) => <p key={text} className="b-copy">{text}</p>)} /></Section> : null}
        {study?.result ? (
          <Section id="result" title="Result" number={after + 2} className="b-sec--result">
            <div className="b-result">
              <p className="b-lead b-result__text">{study.result}</p>
              {project.slug === 'zacapa-rum' ? <InkPlate plate="stamp-passed" tone="vermilion" className="b-result__stamp" window={[0.96, 0.7]} /> : null}
            </div>
          </Section>
        ) : null}
        {story ? <Section id="site" title="The site" number={1}><p className="b-lead">{story.site}</p></Section> : null}
        {story ? <Section id="built" title="What I built" number={2}><p className="b-copy b-copy--large">{story.built}</p></Section> : null}
        {story?.highlights.length ? <Section id="highlights" title="Highlights" number={3}><Rows items={story.highlights.map((text) => <h3 key={text} className="b-rows__name">{text}</h3>)} /></Section> : null}
        {!study && !story ? (
          <Section id="overview" title="Overview" number={1}>
            <p className="b-lead">{project.what}</p>
            {record.length ? <Rows items={record.map((text) => <p key={text} className="b-copy">{text}</p>)} /> : null}
          </Section>
        ) : null}
        {!study && !story && project.built.length ? <Section id="built" title="What I built" number={2}><Rows items={project.built.map((text) => <p key={text} className="b-copy">{text}</p>)} /></Section> : null}
        {project.tier !== 'entry' && project.record.length ? <Section id="record" title="On record"><Rows items={project.record.map((text) => <p key={text} className="b-copy">{text}</p>)} /></Section> : null}
        {stills.length ? (
          <Section id="media" title="Media" className="b-sec--media">
            <ol className="b-stills" role="list">
              {stills.map((still, index) => (
                <li key={still.src}>
                  <figure className="b-stills__figure">
                    <div className="b-recorded__frame" style={{ aspectRatio: `${still.w} / ${still.h}` }}><BleedMedia item={still} alt="" index={index + 1} className="b-recorded__media" /></div>
                    <figcaption className="b-stills__caption">{still.alt}</figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          </Section>
        ) : null}
        <nav aria-label="Next project" className="b-sec b-next" data-b-in="">
          <div className="b-sec__rail">
            <p className="b-next__kicker label">Next · <InkPlate plate={`num-${next.index}`} className="b-next__number" layer="over" reveal="enter" /><span className="visually-hidden">{next.index}</span></p>
          </div>
          <div className="b-sec__body b-next__body">
            <div className="b-next__text">
              <p className="b-next__name"><Link href={`/work/${next.slug}`} className="b-next__link">{next.name}</Link></p>
              <p className="b-copy b-next__label">{next.label}</p>
            </div>
            {paintings[next.slug] ? <span className="b-next__art" aria-hidden="true"><InkPlate plate={`project-${next.slug}`} fit="cover" focus={paintings[next.slug]} layer="under" reveal="enter" window={[0.98, 0.5]} className="b-next__painting" style={{ aspectRatio: 'auto' }} /></span> : null}
          </div>
          <LanePoint y={70} />
        </nav>
      </div>
      <Motion />
    </article>
  )
}
