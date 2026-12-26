import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InkStrip } from './InkStrip'
import '../lab.css'

/** Strip page of the ink lab, kept out of search. */
export const metadata: Metadata = { title: 'Ink strip', robots: { index: false, follow: false } }

/** One plate at five progress values side by side. ?plate=<id>, ?at=0.2,0.4,0.6,0.8,1, ?film=1 reveals the recording with a bleed plate, ?cover=1 crops to a tall frame. */
export default async function InkStripPage({ searchParams }: { searchParams: Promise<{ plate?: string; at?: string; film?: string; cover?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { plate, at, film, cover } = await searchParams
  const values = (at ?? '0.2,0.4,0.6,0.8,1').split(',').map(Number).filter((v) => Number.isFinite(v)).slice(0, 8)
  return <InkStrip plate={plate ?? 'title-koi'} values={values} film={film === '1'} cover={cover === '1'} />
}
