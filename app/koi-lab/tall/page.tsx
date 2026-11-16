import type { Metadata } from 'next'
import { KoiLab } from '../KoiLab'

/** Lab page for the koi, kept out of search. */
export const metadata: Metadata = { title: 'Koi lab, tall', robots: { index: false, follow: false } }

/** Vertical lab: a tall page under a fixed stage, like the inner pages and the phone home. */
export default async function KoiLabTallPage({ searchParams }: { searchParams: Promise<{ debug?: string; hud?: string }> }) {
  const { debug, hud } = await searchParams
  return <KoiLab layout="tall" debug={debug === '1'} hud={hud !== '0'} />
}
