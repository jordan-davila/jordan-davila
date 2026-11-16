'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { InkStage } from '@/components/ink/InkStage'

type InkLabProps = { pin: number | null; debug: boolean; hud: boolean; stress: boolean }
type Place = { x: string; y: string; w?: string; h?: string }

const DESKTOP = '(width >= 64rem) and (height >= 36rem)'

/** Position of a lab item on the sideways track, and on the stacked phone page. */
const at = (desk: Place, phone: Place): CSSProperties => ({ '--x': desk.x, '--y': desk.y, '--w': desk.w ?? 'auto', '--h': desk.h ?? 'auto', '--px': phone.x, '--py': phone.y, '--pw': phone.w ?? 'auto', '--ph': phone.h ?? 'auto' }) as CSSProperties

function Note({ desk, phone, children }: { desk: Place; phone: Place; children: ReactNode }) {
  return <p className="ink-lab__item ink-lab__note" style={at(desk, phone)}>{children}</p>
}

function Anchor({ desk, phone, size, loiter }: { desk: Place; phone: Place; size: number; loiter?: number }) {
  return <span className="ink-lab__item ink-lab__anchor" data-koi-anchor data-koi-size={size} data-koi-size-phone="58" data-koi-loiter={loiter} style={at(desk, phone)} />
}

/** Stand-in page for building the ink stage without the home. */
export function InkLab({ pin, debug, hud, stress }: InkLabProps) {
  const pinRef = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLPreElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  const still = useRef<HTMLImageElement>(null)
  const [mode, setMode] = useState<'sideways' | 'stacked'>('sideways')
  const [open, setOpen] = useState(false)
  const sideways = mode === 'sideways'

  useEffect(() => {
    const query = window.matchMedia(DESKTOP)
    const sync = () => setMode(query.matches ? 'sideways' : 'stacked')
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  // The track position is a direct function of scroll.
  useEffect(() => {
    const el = track.current
    if (!el) return
    if (!sideways) { el.style.transform = ''; return }
    const place = () => {
      if (!pinRef.current) return
      const rect = pinRef.current.getBoundingClientRect()
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      el.style.transform = `translate3d(${-progress * (el.offsetWidth - window.innerWidth)}px, 0, 0)`
    }
    place()
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => { window.removeEventListener('scroll', place); window.removeEventListener('resize', place) }
  }, [sideways])

  useEffect(() => {
    if (!hud) return
    let raf = 0
    const tick = () => {
      raf = window.requestAnimationFrame(tick)
      const koi = window.__koi, ink = window.__ink
      if (!readout.current) return
      if (!koi || !ink) { readout.current.textContent = `ink ${document.documentElement.dataset.ink ?? 'starting'}`; return }
      const plates = ink.plates, shown = plates.filter((p) => p.visible && p.progress > 0)
      readout.current.textContent = `script ${koi.perf.ms.toFixed(2)} ms  max ${koi.perf.max.toFixed(1)}  frame ${koi.perf.frame.toFixed(1)} ms\nplates ${shown.length}/${plates.length} on screen  wet ${shown.filter((p) => p.progress < 1).length}  textures ${ink.textures}  uploads ${ink.uploads}`
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [hud])

  return (
    <div className="ink-lab" data-mode={mode}>
      <div className="ink-lab__pin" ref={pinRef}>
        <div className="ink-lab__sheet">
          <InkStage key={mode} mode={sideways ? 'contained' : 'fixed'} className="ink-lab__stage" debug={debug} pin={pin} lead />
          <div className="ink-lab__track" data-koi-space ref={track}>
            {/* 1. Load: splatter under the heading, a mirrored ghost, a stamp. */}
            <InkPlate plate="tex-splatter-a" layer="under" reveal="load" delay={0.15} duration={0.9} className="ink-lab__item" style={at({ x: '0vw', y: '0svh', h: '62svh' }, { x: '0vw', y: '0svh', w: '96vw' })} />
            <InkPlate plate="title-koi" layer="under" tone="soft" flip="x" rotate={-7} reveal="load" delay={0.4} duration={2.4} className="ink-lab__item" style={at({ x: '50vw', y: '6svh', h: '88svh' }, { x: '24vw', y: '40svh', w: '84vw' })} />
            <InkPlate plate="stamp-seal" tone="vermilion" reveal="load" delay={1.3} duration={0.5} rotate={4} className="ink-lab__item" style={at({ x: '8vw', y: '64svh', h: '10svh' }, { x: '8vw', y: '42svh', w: '15vw' })} />
            <h1 className="ink-lab__item ink-lab__title" style={at({ x: '8vw', y: '20svh' }, { x: '8vw', y: '12svh' })}>Ink <em>lab</em></h1>
            <Note desk={{ x: '8vw', y: '47svh' }} phone={{ x: '8vw', y: '28svh' }}>Every mark on this sheet arrives as ink. Scroll to write, paint, flood and bleed. Scroll back and the paper takes it up again.</Note>
            <Anchor desk={{ x: '66vw', y: '54svh' }} phone={{ x: '50vw', y: '74svh' }} size={34} />

            {/* 2. A giant character written by the scroll. */}
            <InkPlate plate="title-koi" className="ink-lab__item" style={at({ x: '106vw', y: '8svh', h: '84svh' }, { x: '5vw', y: '108svh', w: '90vw' })} />
            <Note desk={{ x: '162vw', y: '78svh' }} phone={{ x: '8vw', y: '168svh' }}>A character plate, written by the scroll from the first stroke down.</Note>
            <Anchor desk={{ x: '180vw', y: '40svh' }} phone={{ x: '50vw', y: '182svh' }} size={28} />

            {/* 3. A painting that paints in, and a tall frame onto the same painting that widens. */}
            <InkPlate plate="paint-stones" layer="under" className="ink-lab__item" style={at({ x: '204vw', y: '9svh', h: '82svh' }, { x: '4vw', y: '204svh', w: '62vw' })} />
            <button type="button" className="ink-lab__item ink-lab__frame" data-no-feed aria-pressed={open} aria-label="Widen the frame" onClick={() => setOpen((v) => !v)} style={at({ x: '250vw', y: '16svh', h: '68svh' }, { x: '58vw', y: '262svh', h: '50svh' })}>
              <InkPlate plate="paint-stones" fit="cover" focus={[0.5, 0.66]} className="ink-lab__fill" />
            </button>
            <Note desk={{ x: '250vw', y: '87svh' }} phone={{ x: '8vw', y: '296svh' }}>The frame is a window onto the painting. Hover, focus or press: it widens.</Note>
            <Anchor desk={{ x: '288vw', y: '34svh' }} phone={{ x: '36vw', y: '322svh' }} size={26} loiter={12} />

            {/* 4. The night floods in. Everything inside it turns to paper white along the bleed. */}
            <InkPlate plate="ground-night" layer="under" night fit="cover" focus={[0, 0.5]} rotate={sideways ? 0 : 90} window={sideways ? [0.96, -1.8] : [0.96, -2.2]} className="ink-lab__item" style={at({ x: '302vw', y: '0svh', w: '190vw', h: '100svh' }, { x: '0vw', y: '336svh', w: '100vw', h: '230svh' })} />
            <InkPlate plate="tex-splatter-c" layer="under" rotate={-12} className="ink-lab__item ink-on-night" style={at({ x: '352vw', y: '60svh', h: '34svh' }, { x: '10vw', y: '420svh', w: '84vw' })} />
            <InkPlate plate="title-koi" className="ink-lab__item ink-on-night" style={at({ x: '418vw', y: '12svh', h: '62svh' }, { x: '14vw', y: '460svh', w: '72vw' })} />
            <Anchor desk={{ x: '392vw', y: '52svh' }} phone={{ x: '50vw', y: '430svh' }} size={36} />
            <Anchor desk={{ x: '466vw', y: '56svh' }} phone={{ x: '50vw', y: '530svh' }} size={28} />
            <Note desk={{ x: '306vw', y: '88svh' }} phone={{ x: '8vw', y: '330svh' }}>The night is a plate. The koi, the splatter and the character flip along its wet edge.</Note>

            {/* 5. Footage and a still, bled in by arrival maps. */}
            <div className="ink-lab__item ink-lab__film" style={at({ x: '506vw', y: '12svh', w: '60vw' }, { x: '4vw', y: '582svh', w: '92vw' })}>
              <video ref={film} src="/media/zacapa-rum/clip.mp4" poster="/media/zacapa-rum/poster.webp" muted loop playsInline autoPlay preload="metadata" aria-label="Screen recording of the Zacapa Rum site" />
              <InkPlate plate="bleed-1" media={film} fit="cover" className="ink-lab__fill" />
            </div>
            <div className="ink-lab__item ink-lab__film" style={at({ x: '574vw', y: '44svh', w: '24vw' }, { x: '30vw', y: '648svh', w: '64vw' })}>
              {/* eslint-disable-next-line @next/next/no-img-element -- lab still, revealed by the stage */}
              <img ref={still} src="/media/zacapa-rum/poster.webp" alt="Still of the Zacapa Rum site" loading="lazy" decoding="async" />
              <InkPlate plate="bleed-2" media={still} fit="cover" className="ink-lab__fill" />
            </div>
            <InkPlate plate="stamp-seal" tone="vermilion" rotate={-6} className="ink-lab__item" style={at({ x: '600vw', y: '14svh', h: '12svh' }, { x: '8vw', y: '652svh', w: '16vw' })} />
            <Note desk={{ x: '574vw', y: '26svh' }} phone={{ x: '8vw', y: '576svh' }}>A recording and a still, bled in from a few seeds in full colour.</Note>
            <Anchor desk={{ x: '590vw', y: '86svh' }} phone={{ x: '50vw', y: '690svh' }} size={22} loiter={10} />
            {stress ? Array.from({ length: 10 }, (_, i) => (
              <InkPlate key={i} plate={i % 3 === 0 ? 'tex-splatter-c' : i % 3 === 1 ? 'title-koi' : 'stamp-seal'} layer={i % 2 ? 'over' : 'under'} tone={i % 3 === 1 ? 'soft' : 'ink'} rotate={i * 23} className="ink-lab__item" style={at({ x: `${508 + i * 9}vw`, y: `${i % 2 ? 76 : 2}svh`, h: '22svh' }, { x: `${4 + (i % 4) * 22}vw`, y: `${600 + i * 4}svh`, w: '20vw' })} />
            )) : null}
          </div>
        </div>
      </div>
      {hud ? <pre className="ink-lab__hud" ref={readout} data-no-feed /> : null}
    </div>
  )
}
