import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Preloader } from '@/components/preloader/Preloader'
import { PRELOAD_SCRIPT } from '@/components/preloader/script'
import { BookDock } from '@/components/ui/BookDock'
import { FeedCursor } from '@/components/ui/FeedCursor'
import { KoiHost } from '@/components/ui/KoiHost'
import { ScrollRoot } from '@/components/ui/ScrollRoot'
import { SiteFooter } from '@/components/ui/SiteFooter'
import { FooterPlacement } from '@/components/ui/FooterPlacement'
import { SiteHeader } from '@/components/ui/SiteHeader'
import { TweakMount } from '@/components/tweaks/TweakMount'
import { TransitionRoot } from '@/components/transition/TransitionRoot'
import { person } from '@/content/person'
import { fontVariables } from './fonts'
import './globals.css'

/** Shared metadata, with indexing disabled unless opted in at build time. */
export const metadata: Metadata = {
  metadataBase: new URL(person.site),
  title: { default: `${person.name} · ${person.title} · Websites and AI agents`, template: `%s · ${person.name}` },
  description: person.summary,
  robots: process.env.INDEX === '1' ? undefined : { index: false, follow: false },
  openGraph: { type: 'website', siteName: person.name, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
}

/** Paper-coloured browser chrome. */
export const viewport: Viewport = { themeColor: '#f7f7f5', colorScheme: 'light' }

/** Fonts, skip link, header, the koi's vertical space in `main`, footer, scrolling and the feeding cursor. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRELOAD_SCRIPT }} />
      </head>
      <body>
        <TweakMount />
        <a href="#main" className="skip-link label">
          Skip to content
        </a>
        <SiteHeader />
        <BookDock />
        <main id="main" tabIndex={-1} data-koi-space="">
          {children}
        </main>
        <KoiHost />
        <FooterPlacement><SiteFooter /></FooterPlacement>
        <ScrollRoot />
        <TransitionRoot />
        <FeedCursor />
        <Preloader />
      </body>
    </html>
  )
}
