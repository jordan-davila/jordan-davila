'use client'

import Image from 'next/image'
import { useLayoutEffect, useRef } from 'react'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { Inscription } from '@/components/jp/Inscription'
import { InkPlate } from '@/components/Plate'
import { person } from '@/content/person'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement } from './placement'

const EMPHASIS = 'routine'
const HERO = { kanjiRight: -26, kanjiBottom: 112, signX: 780, signY: 262, signCell: 20, nameDrop: 176, sealW: 56, ghostX: 356, ghostY: -160, ghostW: 420, washX: 800, washY: 392, washW: 624, textBottom: 84, cueBottom: 33.5 }

/** The opening inscription, ink ghost and measured brush underline around the original standfirst. */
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
    void document.fonts.ready.then(measure)
    measure()
    return () => observer.disconnect()
  }, [])
  return <div ref={root} className="hero" style={placement(HERO)}>
    <InkPlate plate="tex-wash-a" className="hero__wash" layer="under" reveal="load" duration={2.2} />
    <InkPlate plate="title-koi" className="hero__ghost" tone="soft" flip="y" layer="under" reveal="load" delay={0.3} duration={2} />
    <div className="hero__text" data-koi-avoid="">
      <div className="hero__id"><h1 className="visually-hidden">{person.name}</h1><p className="label stone">{person.title} · {person.location}</p></div>
      <p className="hero__standfirst t-standfirst">{before}{after === undefined ? null : <em ref={word} className="t-em">{EMPHASIS}</em>}{after}</p>
    </div>
    <span ref={underline} className="hero__underline"><InkPlate plate="mark-underline-1" tone="vermilion" layer="over" reveal="load" delay={1.5} duration={0.5} /></span>
    <KanjiTitle className="hero__kanji" title="koi" reveal="load" />
    <div className="hero__sign" aria-hidden="true">
      <Inscription plate="line-standfirst" cell={HERO.signCell} reveal="load" delay={1.2} duration={1.5} />
      <div className="hero__signature"><Inscription plate="line-name" cell={HERO.signCell} reveal="load" delay={2.5} duration={0.6} /><InkPlate plate="stamp-seal" tone="vermilion" className="hero__seal" reveal="load" delay={3.1} duration={0.35} /></div>
    </div>
    <p className="hero__cue" aria-hidden="true" data-koi-avoid=""><span className="hero__cue-row"><span className="label">Scroll</span><svg className="hero__cue-arrow" viewBox="0 0 44 10"><path d="M0 5h43M38.5 1l4.5 4-4.5 4" vectorEffect="non-scaling-stroke" /></svg></span></p>
    <KoiSpot x={480} y={430} phone={[42, 51]} size={38} weight={3} hold heading={-10} />
    <KoiSpot x={506} y={186} phone={[26, 48]} size={38} weight={1} />
    <KoiSpot x={664} y={270} phone={[52, 47]} size={38} weight={2} />
    <KoiPathPoint x={735} y={388} phone={[70.7, 55.7]} size={38} sizePhone={62} heading={-10} headingPhone={35} />
    <KoiPathPoint x={1314} y={330} at={0.66} size={32} />
    <Image className="hero__still" src="/art/koi/koi-d-still.webp" alt="" width={814} height={1200} sizes="(min-width: 64rem) 22vw, 40vw" loading="lazy" />
  </div>
}
