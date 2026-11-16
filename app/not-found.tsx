import type { Metadata } from 'next'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { PageHead } from '@/components/page/PageHead'

/** Missing-page metadata from v21. */
export const metadata: Metadata = { title: 'Not found' }

/** A 404: the number and the way home. */
export default function NotFound() {
  return (
    <article className="page inner-page page--missing">
      <PageHead heading="404" label="Page not found" title="lost" caption="notFound">
        <ArrowLink href="/">Jordan Davila</ArrowLink>
      </PageHead>
      <div className="missing-anchor" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
    </article>
  )
}
