import { PageHead } from '@/components/page/PageHead'
import { Actions } from './Actions'

/** Original healthcare introduction copy. */
export function Introduction() {
  return (
    <PageHead heading="Website privacy and accessibility fixes for medical groups" label="Healthcare" title="healthcare">
      <div className="page-hero__lead">
        <p className="t-lead">
          I’m Jordan Davila. I build and audit websites. I fix privacy and accessibility problems on
          medical groups’ websites.
        </p>
        <div>
          <p className="stone">
            I build websites for Diageo&apos;s brands, under its accessibility and claims-review
            rules.
          </p>
          <Actions />
          <p className="label">
            <a href="#healthcare-pricing" className="underline-link">
              Pricing
            </a>
          </p>
        </div>
      </div>
    </PageHead>
  )
}
