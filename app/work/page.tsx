import { InkPlate } from '@/components/Plate'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { WorkList } from '@/components/body-a/WorkList'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { PAINTED } from '@/components/page/paintings'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'
import { clientFilters, isSystem, projects, tagFilters, tagLabels } from '@/content/projects'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** Work index metadata. */
export const metadata = pageMeta('work')

/** Work: the painting alone on top, the title, the lead and the booking button on paper, then the filters and every project as one centred column of rows. */
export default function WorkPage() {
  const rows = projects.map(({ slug, index, name, years, label, category, tags, client, systems }) => ({ slug, index, name, years, label, category, tags, client, system: isSystem({ tags, systems }) }))
  const art = PAINTED.work
  const crop = PAGE_CROPS.work
  return (
    <article className="page inner-page body-a a-page a-page--work">
      <Entrances />
      <Hero far={art.far} near={art.near} focus={[crop.at[0], cropFocusY(crop)]} farFocus={[0.5, 0.5]} crop={crop} centerpiece sun={art.sun} sunPhone={art.sunPhone} sunAt={[68, 22]} mark={<InkPlate plate="title-work" reveal="load" delay={0.6} duration={1.2} />} title="Work" acts="row" lines={{ mark: 2, lead: 2 }} lead={<p>Sites for my own clients, sites I built at Thorium Digital for Diageo and Galaxy Digital, and the AI systems I run.</p>} koi={{ from: [28, 40], to: [74, 80], heading: 26 }}>
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
        </div>
      </Hero>
      <div className="a-body">
        <WorkList rows={rows} clientFilters={clientFilters} tagFilters={tagFilters} tagLabels={tagLabels} />
      </div>
      <JsonLd page="work" />
    </article>
  )
}
