import { PageHead } from '@/components/page/PageHead'
import type { Metadata } from 'next'
import { ContactDetails } from '@/components/contact/ContactDetails'

/** Contact page metadata. */
export const metadata: Metadata = { title: 'Contact' }

/** Direct contact and document links. */
export default function ContactPage() {
  return (
    <article className="page inner-page page--contact">
      <PageHead heading="Contact" title="contact" />
      <ContactDetails />
    </article>
  )
}
