import { KanjiNumber } from '@/components/jp/KanjiNumber'
/** Original healthcare pricing copy. */
export function Pricing() {
  return (
    <section id="healthcare-pricing" aria-labelledby="pricing-title" className="split grid-12">
      <div className="split__head">
        <h2 id="pricing-title" className="section-title label" data-koi-avoid=""><KanjiNumber className="band-number" value={4} />
          Pricing
        </h2>
        <p className="stone" data-koi-avoid="">Flat fees, agreed before any work starts.</p>
      </div>
      <ul className="numbered numbered--plain">
        <li data-koi-avoid="">
          <h3 data-koi-avoid="">The first check is free</h3>
          <p data-koi-avoid="">The finding in my email, with screenshots and the captured requests.</p>
        </li>
        <li data-koi-avoid="">
          <h3 data-koi-avoid="">Quoted for your site</h3>
          <p data-koi-avoid="">Audits and fixes are quoted after that check.</p>
        </li>
        <li data-koi-avoid="">
          <h3 data-koi-avoid="">Payment</h3>
          <p data-koi-avoid="">Half up front and half on delivery.</p>
        </li>
        <li data-koi-avoid="">
          <h3 data-koi-avoid="">Not included</h3>
          <p data-koi-avoid="">
            Legal advice, BAA tool subscriptions (the practice pays the vendor), PDF forms (quoted per
            document), changes inside third-party booking tools, and new copywriting or photos.
          </p>
        </li>
      </ul>
    </section>
  )
}
