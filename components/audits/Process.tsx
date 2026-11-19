import { PagePathPoint, PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
/** Original audits process copy, as numbered steps on a hairline. */
export function Process() {
  return (
    <section aria-labelledby="audit-process" className="wall grid-12">
      <h2 id="audit-process" className="wall__label label" data-koi-avoid=""><KanjiNumber className="band-number" value={3} />
        How it works
      </h2>
      <ol className="steps wall__text">
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={1} />A free evidence check</li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={2} />The audit</li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={3} />The fix</li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={4} />A rescan with a written record</li>
        <li data-koi-avoid=""><KanjiNumber className="step-number" value={5} />Optional monthly monitoring</li>
      </ol>
      <PagePathPoint x={86} y={55} at={0.5} />
      <PathSpots spots={KOI_PATHS.audits.process} />
    </section>
  )
}
