import { PageArt } from '@/components/page/PageArt'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
/** Original healthcare checks copy. */
export function Checks() {
  return (
    <section aria-labelledby="checks-title" className="panels grid-12">
      <h2 id="checks-title" className="section-title label" data-koi-avoid=""><KanjiNumber className="band-number" value={2} />
        What I check
      </h2>
      <div>
        <ul className="panels__grid panels__grid--two">
          <li className="panels__item" data-koi-avoid="">
            <h3 className="panels__title" data-koi-avoid="">Page addresses sent to ad platforms</h3>
            <p className="panels__body" data-koi-avoid="">
              Booking pages and condition pages whose address is sent to Google Ads, Meta or
              Microsoft Ads.
            </p>
          </li>
          <li className="panels__item" data-koi-avoid="">
            <h3 className="panels__title" data-koi-avoid="">Session recorders on sensitive pages</h3>
            <p className="panels__body" data-koi-avoid="">Hotjar, Microsoft Clarity and FullStory.</p>
          </li>
          <li className="panels__item" data-koi-avoid="">
            <h3 className="panels__title" data-koi-avoid="">Tracking before consent</h3>
            <p className="panels__body" data-koi-avoid="">Tracking that starts before the cookie banner choice.</p>
          </li>
          <li className="panels__item" data-koi-avoid="">
            <h3 className="panels__title" data-koi-avoid="">Booking forms people can use</h3>
            <p className="panels__body" data-koi-avoid="">
              Forms that screen readers can’t use. WCAG 2.1 AA is the standard.
            </p>
          </li>
        </ul>
        <p className="note label" data-koi-avoid="">
          HHS moved its web accessibility deadline to May 11, 2027 for practices with 15 or more
          employees that take Medicaid or other HHS funds.
        </p>
      </div>
      <PageArt name="crane" className="service-art" />
      <div className="section-anchor section-anchor--left" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
    </section>
  )
}
