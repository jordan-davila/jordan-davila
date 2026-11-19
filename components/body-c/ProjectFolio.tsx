import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { NIGHT_PROJECTS, projectPainting } from '@/components/page/paintings'
import { BleedMedia } from '@/components/work/BleedMedia'
import { NightGround } from '@/components/work/NightGround'
import { paintings } from '@/content/paintings'
import { diageoNote, nextProject, projects, tagLabels } from '@/content/projects'
import { stillAlt } from '@/content/stills'
import type { Project } from '@/content/types'
import { pad } from '@/lib/format'
import { mediaItems } from '@/lib/media'
import { Break, FolioPage, Hero, Lane, PlateFigure, Pull, Section, Sidenotes, Statement } from './Folio'

/** Where the koi starts in a project's banner, in percentages of the banner, on the light part of each painting's crop. */
const KOI_START: Record<string, [number, number]> = { 'zacapa-rum': [50, 86], 'galaxy-gravity': [24, 22] }

/** A numbered list of steps or names under a section heading. */
function Steps({ items, names = false }: { items: string[]; names?: boolean }) {
  return (
    <ol className={`c-points${names ? ' c-points--two c-points--names' : ' c-points--steps'}`}>
      {items.map((item) => <li key={item} className="c-point" data-rise="">{names ? <h3 className="c-point__title">{item}</h3> : <p className="c-point__text">{item}</p>}</li>)}
    </ol>
  )
}

/** A project page in body version C: the banner and title, the facts as sidenotes, the recording as a plate, the text and the next project. */
export function ProjectFolio({ project }: { project: Project }) {
  const media = mediaItems(project)
  const next = nextProject(project.slug)
  const alts = stillAlt[project.slug] ?? []
  const stills = [
    ...(project.media.kind === 'stills' ? media.slice(1).map((m, i) => ({ ...m, alt: alts[i + 1] ?? project.name })) : []),
    ...project.gallery.map((g) => ({ kind: 'image' as const, src: g.src, w: g.w, h: g.h, alt: g.alt })),
  ]
  const night = NIGHT_PROJECTS.includes(project.slug)
  const painted = projectPainting(project.slug, project.index, paintings[project.slug]?.[0])
  const art = { koi: KOI_START[project.slug], far: painted.far, near: painted.near, focus: paintings[project.slug] ?? painted.focus, sun: painted.sun, sunPhone: painted.sunPhone }
  const note = project.category === 'diageo' ? diageoNote : null
  const facts: [string, string][] = [
    ['Role', project.role],
    ['Years', project.years],
    ...(project.client ? [['Client', project.client] as [string, string]] : []),
    ...(project.stack.length ? [['Stack', project.stack.join(', ')] as [string, string]] : []),
  ]
  const item = media[0]
  const study = project.tier === 'case' ? project.study : undefined
  const story = project.tier === 'story' ? project.story : undefined
  const sections = study?.sections?.filter((section) => section.text) ?? []
  const lead = study?.constraints ? 2 : 1
  const after = lead + (study?.sections?.length ?? 0)
  const record = project.record.filter((paragraph) => paragraph !== project.what)
  const passed = project.slug === 'zacapa-rum'
  const nextNight = NIGHT_PROJECTS.includes(next.slug)
  return (
    <FolioPage night={night} tier={project.tier} className="c-project">
      {night ? <NightGround /> : null}
      <Hero
        art={art}
        title={project.name}
        kicker={<>{project.client ?? project.category} · {project.years}</>}
        mark={<InkPlate plate={`num-${project.index}`} className="c-hero__glyphs" reveal="load" delay={0.9} duration={1.2} />}
        lead={<p>{project.what}</p>}
        aside={<>
          <p className="c-hero__fact">{project.label}</p>
          <p className="c-small c-hero__count"><span>{pad(project.index)}</span> <span>/ {pad(projects.length)}</span></p>
        </>}
      />

      <Section id="shows" title={project.tags.length ? 'What it shows' : undefined} className="c-sec--facts">
        {project.tags.length ? null : <h2 id="shows" className="visually-hidden">Facts</h2>}
        <div className="c-feature">
          <div className="c-feature__main">
            {project.tags.length ? (
              <ul className="c-tags" data-rise="">
                {project.tags.map((tag) => <li key={tag} className="c-tags__tag">{tagLabels[tag]}</li>)}
              </ul>
            ) : null}
            {note ? <div className="c-copy" data-rise=""><p>{note}</p></div> : null}
          </div>
          <Sidenotes facts={facts} />
        </div>
      </Section>

      {item || project.links.length || project.media.kind === 'clip' ? (
        <Section id={item ? 'recorded' : 'links'} title={item ? 'The site, recorded' : 'Links'} className="c-sec--recorded">
          {item ? (
            <PlateFigure ratio={`${item.w} / ${item.h}`} className="c-plate--wide">
              <BleedMedia item={item} alt={alts[0] ?? project.name} index={project.index} className="c-plate__bleed" focus={item.h > item.w * 1.2 ? [0.5, 0] : undefined} />
            </PlateFigure>
          ) : null}
          {project.links.length || project.media.kind === 'clip' ? (
            <div className="c-plate__notes" data-rise="">
              {project.links.length ? (
                <div className="c-links">
                  {item ? <h3 className="c-small c-links__label">Links</h3> : null}
                  <ul className="c-links__list">{project.links.map((link) => <li key={link.href}><a href={link.href}>{link.label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11 11 1M4 1h7v7" vectorEffect="non-scaling-stroke" /></svg></a></li>)}</ul>
                </div>
              ) : null}
              {project.media.kind === 'clip' ? <p className="c-links__full"><a href={project.media.clip}>The full recording of {project.name} (MP4)</a></p> : null}
            </div>
          ) : null}
        </Section>
      ) : null}

      {study ? (
        <>
          {study.problem ? <Section id="problem" title="Problem" number={1}><Statement>{study.problem}</Statement></Section> : null}
          {study.constraints ? <Section id="constraints" title="Constraints" number={2}><Statement>{study.constraints}</Statement></Section> : null}
          {sections.map((section, index) => <Section key={section.label} id={`study-section-${index + 1}`} title={section.label} number={index + lead + 1}><Statement>{section.text}</Statement></Section>)}
          {study.did.length ? <Section id="did" title="What I did" number={after + 1}><Steps items={study.did} /></Section> : null}
          {study.result ? (
            <Section id="result" title="Result" number={after + 2} className="c-sec--result">
              <div className="c-result">
                <Pull className="c-result__text">{study.result}</Pull>
                {passed ? <span className="c-result__stamp" aria-hidden="true"><InkPlate plate="stamp-passed" tone="vermilion" window={[1.02, 0.84]} rotate={-5} /></span> : null}
              </div>
            </Section>
          ) : null}
        </>
      ) : story ? (
        <>
          <Section id="site" title="The site" number={1}><Statement>{story.site}</Statement></Section>
          <Section id="built" title="What I built" number={2}><Statement>{story.built}</Statement></Section>
          {story.highlights.length ? <Section id="highlights" title="Highlights" number={3}><Steps items={story.highlights} names /></Section> : null}
        </>
      ) : (
        <>
          <Section id="overview" title="Overview" number={1}>
            <Statement>{project.what}</Statement>
            {record.length ? <ol className="c-points c-points--steps">{record.map((entry) => <li key={entry} className="c-point" data-rise=""><p className="c-point__text">{entry}</p></li>)}</ol> : null}
          </Section>
          {project.built.length ? <Section id="built" title="What I built" number={2}><Steps items={project.built} /></Section> : null}
        </>
      )}

      {project.tier !== 'entry' && project.record.length ? <Section id="record" title="On record"><Steps items={project.record} /></Section> : null}

      {stills.length ? (
        <Section id="media" title="Media" className="c-sec--stills">
          <ol className="c-stills">
            {stills.map((still, index) => (
              <li key={still.src} className={still.h >= still.w ? 'c-stills__item c-stills__item--square' : 'c-stills__item'}>
                <PlateFigure ratio={`${still.w} / ${still.h}`} caption={still.alt}>
                  <BleedMedia item={still} alt="" index={index + 1} className="c-plate__bleed" />
                </PlateFigure>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      <nav aria-label="Next project" className="c-sec c-next">
        <Break />
        <div className="c-next__grid" data-rise="">
          <div className="c-next__text">
            <p className="c-small c-next__kicker">Next · <span className="c-next__number"><InkPlate plate={`num-${next.index}`} layer="over" reveal="enter" /><span className="visually-hidden">{next.index}</span></span></p>
            <p className="c-next__name"><Link href={`/work/${next.slug}`} className="c-next__link">{next.name}</Link></p>
            <p className="c-next__label">{next.label}</p>
          </div>
          {paintings[next.slug] ? (
            <div className={`c-plate__frame c-next__plate${nextNight && !night ? ' c-next__plate--night' : ''}`} aria-hidden="true">
              <InkPlate plate={`project-${next.slug}`} fit="cover" focus={paintings[next.slug]} layer="under" reveal="enter" window={[0.98, 0.5]} className="c-next__painting" style={{ aspectRatio: 'auto' }} />
            </div>
          ) : null}
        </div>
        <Lane />
      </nav>
    </FolioPage>
  )
}
