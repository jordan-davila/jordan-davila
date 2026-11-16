import { PageArt } from '@/components/page/PageArt'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { checks } from '@/content/record'

/** Original audits checks copy, set as six numbered panels. */
export function Checks() {
  return (
    <section aria-labelledby="audit-checks" className="panels grid-12">
      <h2 id="audit-checks" className="section-title label" data-koi-avoid=""><KanjiNumber className="band-number" value={1} />
        What I check
      </h2>
      <ul className="panels__grid">
        {checks.map((check, i) => (
          <li key={check.area} className="panels__item" data-koi-avoid="">
            <KanjiNumber className="panels__num" value={i + 1} />
            <h3 className="panels__title" data-koi-avoid="">{check.area}</h3>
            <p className="panels__body" data-koi-avoid="">{check.means}</p>
          </li>
        ))}
      </ul>
      <PageArt name="stones" className="service-art" />
      <div className="section-anchor section-anchor--left" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
    </section>
  )
}
