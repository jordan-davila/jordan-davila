import Link from 'next/link'
import { getProject } from '@/content/projects'
import { checks } from '@/content/record'

/** The six checks, optionally linked to their proof. */
export function CheckList({ proof = false }: { proof?: boolean }) {
  return (
    <ol className="check-list">
      {checks.map((check) => (
        <li key={check.id} className="check-list__item">
          <span className="label stone">{check.id}</span>
          <h3 className="check-list__area">{check.area}</h3>
          <p className="check-list__means">{check.means}</p>
          {proof ? (
            <ul className="check-list__proof label" aria-label={`Proof for ${check.area}`}>
              {check.where.map((slug) => (
                <li key={slug}>
                  <Link href={slug.startsWith('/') ? slug : `/work/${slug}`}>
                    {slug === '/healthcare' ? 'Medical groups' : (getProject(slug)?.name ?? slug)}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
