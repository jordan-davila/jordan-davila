'use client'

import { useLayoutEffect, useRef } from 'react'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { Inscription } from '@/components/jp/Inscription'
import { InkPlate } from '@/components/Plate'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'
import { KoiPath } from './KoiPath'
import { KoiSpot } from './KoiSpot'
import { placement } from './placement'

const EMPHASIS = 'routine'
const HERO = { kanjiRight: -26, kanjiBottom: 112, signX: 780, signY: 262, signCell: 20, nameDrop: 176, sealW: 56, ghostX: 356, ghostY: -160, ghostW: 420, washX: 800, washY: 392, washW: 624, textBottom: 84 }

/** The opening inscription, ink ghost and measured brush underline around the page's headline, with the booking action under it on phones. */
export function Hero() {
  const root = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLElement>(null)
  const underline = useRef<HTMLSpanElement>(null)
  const [before, after] = person.standfirst.split(EMPHASIS)
  useLayoutEffect(() => {
    const measure = () => {
      if (!root.current || !word.current || !underline.current) return
      const box = word.current.getBoundingClientRect()
      const parent = root.current.getBoundingClientRect()
      underline.current.style.width = `${box.width * 1.3}px`
      underline.current.style.left = `${box.left - parent.left - box.width * 0.15}px`
      underline.current.style.top = `${box.bottom - parent.top - box.height * 0.2}px`
    }
    const observer = new ResizeObserver(measure)
    if (root.current) observer.observe(root.current)
    if (word.current?.parentElement) observer.observe(word.current.parentElement)
    void document.fonts.ready.then(measure)
    measure()
    return () => observer.disconnect()
  }, [])
  return <div ref={root} className="hero" style={placement(HERO)}>
    <InkPlate plate="tex-wash-a" className="hero__wash" layer="under" reveal="load" duration={2.2} />
    <InkPlate plate="title-koi" className="hero__ghost" tone="soft" flip="y" layer="under" reveal="load" delay={0.3} duration={2} />
    <div className="hero__text" data-koi-avoid="">
      <h1 className="hero__standfirst t-standfirst"><span className="visually-hidden">{person.name}, {person.title.toLowerCase()}. </span>{before}{after === undefined ? null : <em ref={word} className="t-em">{EMPHASIS}</em>}{after}</h1>
      <BookButton className="hero__book" />
    </div>
    <span ref={underline} className="hero__underline"><InkPlate plate="mark-underline-1" tone="vermilion" layer="over" reveal="load" delay={1.5} duration={0.5} /></span>
    <KanjiTitle className="hero__kanji" title="koi" reveal="load" />
    <div className="hero__sign" aria-hidden="true">
      <Inscription plate="line-standfirst" cell={HERO.signCell} reveal="load" delay={1.2} duration={1.5} />
      <div className="hero__signature"><Inscription plate="line-name" cell={HERO.signCell} reveal="load" delay={2.5} duration={0.6} /><InkPlate plate="stamp-seal" tone="vermilion" className="hero__seal" reveal="load" delay={3.1} duration={0.35} /></div>
    </div>
    <KoiSpot x={480} y={430} phone={[42, 51]} size={38} weight={3} hold heading={-10} />
    <KoiSpot x={506} y={186} phone={[26, 48]} size={38} weight={1} />
    <KoiSpot x={664} y={270} phone={[52, 47]} size={38} weight={2} />
    <KoiPath part="koi" />
    {/* eslint-disable-next-line @next/next/no-img-element -- the plain fallback of the canvas koi, not shown while it swims; next/image would add its runtime to the home */}
    <img className="hero__still" src="/art/koi/koi-d-still.webp" srcSet={[384, 640, 828].map((w) => `/_next/image?url=%2Fart%2Fkoi%2Fkoi-d-still.webp&w=${w}&q=75 ${w}w`).join(', ')} sizes="(min-width: 64rem) 22vw, 40vw" alt="" width={814} height={1200} loading="lazy" decoding="async" />
  </div>
}
