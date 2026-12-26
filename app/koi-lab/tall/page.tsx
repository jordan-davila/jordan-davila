import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { KoiLab } from '../KoiLab'
import '../lab.css'

/** Lab page for the koi, kept out of search. */
export const metadata: Metadata = { title: 'Koi lab, tall', robots: { index: false, follow: false } }

/** Vertical lab: a tall page under a fixed stage, like the inner pages and the phone home. */
export default async function KoiLabTallPage({ searchParams }: { searchParams: Promise<{ debug?: string; hud?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { debug, hud } = await searchParams
  return <KoiLab layout="tall" debug={debug === '1'} hud={hud !== '0'} />
}
