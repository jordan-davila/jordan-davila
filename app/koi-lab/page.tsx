import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { KoiLab } from './KoiLab'
import './lab.css'

/** Lab page for the koi, kept out of search. */
export const metadata: Metadata = { title: 'Koi lab', robots: { index: false, follow: false } }

/** Sideways lab: a sticky sheet and a 500vw track, like the home. ?debug=1 draws the spine, target, spots and text boxes, ?audit=1 runs and prints the manners audit. */
export default async function KoiLabPage({ searchParams }: { searchParams: Promise<{ debug?: string; hud?: string; audit?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { debug, hud, audit } = await searchParams
  return <KoiLab layout="sideways" debug={debug === '1'} hud={hud !== '0'} audit={audit === '1'} />
}
