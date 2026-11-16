'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { KoiStage } from '@/components/koi/KoiStage'

type KoiLabProps = { layout: 'sideways' | 'tall'; debug: boolean; hud: boolean }

const box = (left: string, top: string, width?: string, height?: string): CSSProperties => ({ left, top, width, height })

/** Things under the koi on the sideways track: anchors, the night ground and notes. */
function UnderSideways() {
  return (
    <>
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="38" style={box('46vw', '46%')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="30" style={box('150vw', '58%')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="30" data-koi-loiter="12" style={box('232vw', '50%')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="32" style={box('285vw', '52%')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="18" data-koi-loiter="9" style={box('375vw', '40%')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="26" style={box('452vw', '55%')} />
      <div className="koi-lab__night" data-koi-night style={box('230vw', '0', '110vw', '100%')} />
      <div className="koi-lab__stone" data-koi-avoid style={box('168vw', '22%', '7vw', '7vw')} />
      <p className="koi-lab__note" style={box('6vw', '80%')}>Click the paper to feed the koi. Sweep the pointer past its head. Rest it nearby.</p>
      <p className="koi-lab__note" style={box('106vw', '84%')}>Grey frame and kanji sit above the canvas. The pale stone is a soft obstacle.</p>
      <p className="koi-lab__note" style={box('356vw', '84%')}>Small koi, 18vw, loiter 9vw.</p>
    </>
  )
}

/** Things over the koi on the sideways track: giant character plates and tall frames. */
function OverSideways() {
  return (
    <>
      <InkPlate plate="title-koi" reveal="none" className="koi-lab__kanji" style={box('70vw', '18vh', undefined, '62vh')} />
      <InkPlate plate="title-work" reveal="none" className="koi-lab__kanji" style={box('106vw', '14vh', undefined, '68vh')} />
      <div className="koi-lab__frame" style={box('134vw', '12vh', '13vw', '68vh')} />
      <div className="koi-lab__frame" style={box('186vw', '20vh', '13vw', '68vh')} />
      <InkPlate plate="title-galaxy" reveal="none" className="koi-lab__kanji" style={box('312vw', '14vh', undefined, '68vh')} />
      <div className="koi-lab__frame" style={box('262vw', '16vh', '13vw', '68vh')} />
    </>
  )
}

/** The same cast stacked for the vertical page. */
function Tall() {
  return (
    <>
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="38" style={box('46%', '46svh')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="30" style={box('40%', '150svh')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="30" data-koi-loiter="12" style={box('50%', '232svh')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="32" style={box('50%', '285svh')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="18" data-koi-size-phone="40" data-koi-loiter="9" style={box('60%', '375svh')} />
      <span className="koi-lab__anchor" data-koi-anchor data-koi-size="26" style={box('45%', '460svh')} />
      <div className="koi-lab__night" data-koi-night style={box('0', '230svh', '100%', '110svh')} />
      <InkPlate plate="title-koi" reveal="none" className="koi-lab__kanji" style={{ ...box('auto', '14svh', undefined, 'min(62svh, 40vw)'), right: '4vw', zIndex: 2 }} />
      <InkPlate plate="title-work" reveal="none" className="koi-lab__kanji" style={{ ...box('auto', '112svh', undefined, 'min(68svh, 44vw)'), right: '4vw', zIndex: 2 }} />
      <div className="koi-lab__frame" style={{ ...box('12%', '120svh', 'max(13vw, 120px)', '68svh'), zIndex: 2 }} />
      <div className="koi-lab__frame" style={{ ...box('56%', '248svh', 'max(13vw, 120px)', '68svh'), zIndex: 2 }} />
      <InkPlate plate="title-galaxy" reveal="none" className="koi-lab__kanji" style={{ ...box('auto', '240svh', undefined, 'min(68svh, 44vw)'), right: '4vw', zIndex: 2 }} />
      <p className="koi-lab__note" style={box('6vw', '82svh')}>Tap the paper to feed the koi.</p>
    </>
  )
}

/** Stand-in page for building the koi without the home. */
export function KoiLab({ layout, debug, hud }: KoiLabProps) {
  const pin = useRef<HTMLDivElement>(null)
  const under = useRef<HTMLDivElement>(null)
  const over = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLPreElement>(null)

  // The track position is a direct function of scroll.
  useEffect(() => {
    if (layout !== 'sideways') return
    const place = () => {
      if (!pin.current || !under.current || !over.current) return
      const rect = pin.current.getBoundingClientRect()
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      const x = -progress * (under.current.offsetWidth - window.innerWidth)
      under.current.style.transform = over.current.style.transform = `translate3d(${x}px, 0, 0)`
    }
    place()
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => { window.removeEventListener('scroll', place); window.removeEventListener('resize', place) }
  }, [layout])

  useEffect(() => {
    if (!hud) return
    let raf = 0
    const tick = () => {
      raf = window.requestAnimationFrame(tick)
      const koi = window.__koi
      if (!readout.current) return
      if (!koi) { readout.current.textContent = `koi ${document.documentElement.dataset.koi ?? 'starting'}`; return }
      const s = koi.state, i = koi.info
      readout.current.textContent = s
        ? `${s.mode.padEnd(7)} ${(s.speed / i.length).toFixed(2)} BL/s  beat ${s.beat.toFixed(2)}\nscript ${koi.perf.ms.toFixed(2)} ms  max ${koi.perf.max.toFixed(1)}  frame ${koi.perf.frame.toFixed(1)} ms\nlength ${i.length.toFixed(0)}px  dots ${i.pellets}  nights ${i.nights}`
        : `still (reduced ${i.reduced})  script ${koi.perf.ms.toFixed(2)} ms`
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [hud])

  return (
    <div className="koi-lab">
      {layout === 'sideways' ? (
        <div className="koi-lab__pin" ref={pin}>
          <div className="koi-lab__sheet">
            <div className="koi-lab__track" data-koi-space ref={under}><UnderSideways /></div>
            <KoiStage mode="contained" className="koi-lab__stage" debug={debug} />
            <div className="koi-lab__track koi-lab__track--over" ref={over}><OverSideways /></div>
          </div>
        </div>
      ) : (
        <div className="koi-lab__tall" data-koi-space>
          <Tall />
          <KoiStage className="koi-lab__stage" debug={debug} lead />
        </div>
      )}
      {hud ? <pre className="koi-lab__hud" ref={readout} data-no-feed /> : null}
    </div>
  )
}
