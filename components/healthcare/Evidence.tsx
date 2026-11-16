import { KanjiNumber } from '@/components/jp/KanjiNumber'
/** Original healthcare evidence copy. */
export function Evidence() {
  return (
    <section aria-labelledby="evidence-title" className="statement grid-12">
      <h2 id="evidence-title" className="section-title label" data-koi-avoid=""><KanjiNumber className="band-number" value={1} />
        Start with the evidence.
        <br />
        The first check is free.
      </h2>
      <p className="statement__body" data-koi-avoid="">
        If you came from my email, I’ll check that finding with you. You get screenshots and the
        captured requests so you can see what the website sends.
      </p>
    </section>
  )
}
