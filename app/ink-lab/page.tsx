import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InkLab } from './InkLab'
import './lab.css'

/** Lab page for the ink stage, kept out of search. */
export const metadata: Metadata = { title: 'Ink lab', robots: { index: false, follow: false } }

/** The ink lab: a sideways track like the home (stacked on phones). ?p=0..1 pins every reveal, ?debug=1 labels the boxes, ?hud=0, ?stress=1. */
export default async function InkLabPage({ searchParams }: { searchParams: Promise<{ p?: string; debug?: string; hud?: string; stress?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { p, debug, hud, stress } = await searchParams
  const pin = p === undefined || p === '' || Number.isNaN(Number(p)) ? null : Math.max(0, Math.min(1, Number(p)))
  return <InkLab pin={pin} debug={debug === '1'} hud={hud !== '0'} stress={stress === '1'} />
}
