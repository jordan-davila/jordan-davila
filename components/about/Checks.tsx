import Link from 'next/link'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Strip, Strips } from '@/components/leaf/Strips'
import { KOI_PATHS } from '@/components/page/paths'
import { getProject } from '@/content/projects'
import { checks } from '@/content/record'

/** The six checks as hanging strips, each with its proof links, under the pine. */
export function Checks() {
  return (
    <Leaf id="about-checks" kind="strips" className="leaf--checks">
      <LeafArt plate="leaf-pine" anchor="tr" flip="x" width={430} phone={230} />
      <LeafMark id="about-checks" title="What I check" number={6} />
      <Strips as="ol" className="strips--dense">
        {checks.map((check, index) => (
          <Strip key={check.id} number={index + 1}>
            <p className="strip__id label stone" data-koi-avoid="">{check.id}</p>
            <Lines as="h3" className="strip__title">{check.area}</Lines>
            <Lines className="strip__text">{check.means}</Lines>
            <ul className="strip__links label" aria-label={`Proof for ${check.area}`} data-koi-avoid="">
              {check.where.map((slug) => (
                <li key={slug}><Link href={slug.startsWith('/') ? slug : `/work/${slug}`}>{slug === '/healthcare' ? 'Medical groups' : (getProject(slug)?.name ?? slug)}</Link></li>
              ))}
            </ul>
          </Strip>
        ))}
      </Strips>
      <LeafKoi spots={KOI_PATHS.about.checks} rest={{ x: 50, y: 90, phone: [78, 98] }} />
    </Leaf>
  )
}
