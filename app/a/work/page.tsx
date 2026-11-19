import type { Metadata } from 'next'
import { InkPlate } from '@/components/Plate'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { WorkList } from '@/components/body-a/WorkList'
import { PAINTED } from '@/components/page/paintings'
import { clientFilters, entryOf, projects, tagFilters, tagLabels } from '@/content/projects'
import { pad } from '@/lib/format'

/** Work index metadata, as the source page. */
export const metadata: Metadata = { title: 'Work' }

/** Body version A of Work: the painting alone on top, the title on paper, then the filters and every project as one centred column of rows. */
export default function WorkA() {
  const rows = projects.map((project) => ({ ...entryOf(project), client: project.client }))
  const art = PAINTED.work
  return (
    <article className="page inner-page body-a a-page a-page--work">
      <Entrances />
      <Hero far={art.far} near={art.near} focus={[0.7, 0.5]} sun={art.sun} sunPhone={art.sunPhone} mark={<InkPlate plate="title-work" reveal="load" delay={0.6} duration={1.2} />} title="Work" koi={{ from: [28, 40], to: [74, 80], heading: 26 }}>
        <p className="a-hero__count">{pad(projects.length)} projects</p>
      </Hero>
      <div className="a-body">
        <WorkList rows={rows} clientFilters={clientFilters} tagFilters={tagFilters} tagLabels={tagLabels} />
      </div>
    </article>
  )
}
