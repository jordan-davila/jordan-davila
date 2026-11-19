import type { CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'
import { Inscription } from '@/components/jp/Inscription'
import { PaintedArt } from '@/components/page/PaintedArt'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { Dot } from '@/components/ui/Dot'
import { Label } from '@/components/ui/Label'
import { person } from '@/content/person'

/** Where the koi rests beside his head: percentages of the first screen, desktop and phone. */
const HOLD = { x: 77, y: 33, px: 64, py: 96, size: 21, sizePhone: 40, heading: 100 }

/** The About opening: Jordan's ink portrait large in the centre over the koi, the sun behind his head, the inscription in the sky and the first paragraph of the bio set large on the paper below. */
export function PortraitHero() {
  return (
    <header className="painted painted--portrait">
      <PaintedArt far="paint-about-far" near="paint-about-hero" nearFit="contain" nearClassName="painted__portrait" focus={[0.5, 0.5]} sun={[0.6, 0.11]} sunPhone={[0.66, 0.2]}>
        <PathSpots spots={KOI_PATHS.about.hero} />
        <div
          className="painted__rest"
          data-koi-anchor=""
          data-koi-hold=""
          data-koi-size={HOLD.size}
          data-koi-size-phone={HOLD.sizePhone}
          data-koi-heading={HOLD.heading}
          aria-hidden="true"
          style={{ '--x': HOLD.x, '--y': HOLD.y, '--px': HOLD.px, '--py': HOLD.py } as CSSProperties}
        />
      </PaintedArt>
      <div className="painted__inscription" aria-hidden="true">
        <InkPlate plate="title-about" className="painted__glyphs" reveal="load" delay={1.6} duration={1.4} />
        <Inscription plate="line-name" className="painted__caption" cell={16} reveal="load" delay={2.6} duration={1.1} />
      </div>
      <div className="painted__text painted__statement" data-koi-avoid="">
        <Label as="h1" avoid className="painted__label painted__heading">
          <Dot />
          About
        </Label>
        <p className="painted__description" data-koi-avoid="">{person.bio[0]}</p>
      </div>
      <p className="painted__cue label" data-koi-avoid="">
        <span>Scroll</span>
        <svg aria-hidden="true" viewBox="0 0 10 44">
          <path d="M5 0v43M1 38.5l4 4.5 4-4.5" />
        </svg>
      </p>
    </header>
  )
}
