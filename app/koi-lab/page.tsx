import type { Metadata } from 'next'
import { KoiLab } from './KoiLab'

/** Lab page for the koi, kept out of search. */
export const metadata: Metadata = { title: 'Koi lab', robots: { index: false, follow: false } }

/** Sideways lab: a sticky sheet and a 500vw track, like the home. Add ?debug=1 for the spine and target. */
export default async function KoiLabPage({ searchParams }: { searchParams: Promise<{ debug?: string; hud?: string }> }) {
  const { debug, hud } = await searchParams
  return <KoiLab layout="sideways" debug={debug === '1'} hud={hud !== '0'} />
}
