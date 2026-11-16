import { KanjiNumber } from '@/components/jp/KanjiNumber'
/** Original healthcare process copy. */
export function Process() {
  return (
    <section aria-labelledby="process-title" className="split grid-12">
      <div className="split__head">
        <h2 id="process-title" className="section-title label" data-koi-avoid=""><KanjiNumber className="band-number" value={3} />
          From finding
          <br />
          to fix
        </h2>
        <p className="stone" data-koi-avoid="">Ad tracking keeps working without health data.</p>
      </div>
      <ol className="numbered">
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={1} />
          <h3 data-koi-avoid="">A free evidence check</h3>
          <p data-koi-avoid="">The finding in the email, with screenshots and captured requests.</p>
        </li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={2} />
          <h3 data-koi-avoid="">An audit</h3>
          <p data-koi-avoid="">A whole-site check and a fix list.</p>
        </li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={3} />
          <h3 data-koi-avoid="">The fix</h3>
          <p data-koi-avoid="">Tracking, accessibility or a rebuild, based on the audit.</p>
        </li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={4} />
          <h3 data-koi-avoid="">A rescan and written record</h3>
          <p data-koi-avoid="">A record for your practice’s compliance file.</p>
        </li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={5} />
          <h3 data-koi-avoid="">Monitoring, if you want it</h3>
          <p data-koi-avoid="">A monthly rescan, report and small fixes when a problem comes back.</p>
        </li>
      </ol>
    </section>
  )
}
