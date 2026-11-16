import { KanjiNumber } from '@/components/jp/KanjiNumber'
/** Original healthcare process copy. */
export function Process() {
  return (
    <section aria-labelledby="process-title" className="split grid-12">
      <div className="split__head">
        <h2 id="process-title" className="section-title label"><KanjiNumber className="band-number" value={3} />
          From finding
          <br />
          to fix
        </h2>
        <p className="stone">Ad tracking keeps working without health data.</p>
      </div>
      <ol className="numbered">
        <li><KanjiNumber className="step-number" value={1} />
          <h3>A free evidence check</h3>
          <p>The finding in the email, with screenshots and captured requests.</p>
        </li>
        <li><KanjiNumber className="step-number" value={2} />
          <h3>An audit</h3>
          <p>A whole-site check and a fix list.</p>
        </li>
        <li><KanjiNumber className="step-number" value={3} />
          <h3>The fix</h3>
          <p>Tracking, accessibility or a rebuild, based on the audit.</p>
        </li>
        <li><KanjiNumber className="step-number" value={4} />
          <h3>A rescan and written record</h3>
          <p>A record for your practice’s compliance file.</p>
        </li>
        <li><KanjiNumber className="step-number" value={5} />
          <h3>Monitoring, if you want it</h3>
          <p>A monthly rescan, report and small fixes when a problem comes back.</p>
        </li>
      </ol>
    </section>
  )
}
