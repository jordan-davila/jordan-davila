import { TweakLoader } from './TweakLoader'

const DEV = process.env.NODE_ENV !== 'production'

// Before the first paint: re-applies the last values the bar wrote (custom properties, attributes and rules), so a
// reload shows the tweaked page at once. It does nothing unless the bar is enabled.
const PAINT = `(function(){try{var d=document.documentElement,l=localStorage,q=location.search;if(/[?&]tweaks=0/.test(q))return;if(!${DEV}&&l.getItem('nijimi-tweaks-on')!=='1'&&!/[?&]tweaks/.test(q))return;var p=JSON.parse(l.getItem('nijimi-tweaks-paint-v1')||'null');if(!p)return;p.s.forEach(function(e){d.style.setProperty(e[0],e[1])});p.a.forEach(function(e){d.setAttribute(e[0],e[1])});if(p.r){var t=document.createElement('style');t.id='tw-rules';t.textContent=p.r;document.head.appendChild(t)}}catch(e){}})()`

/** The tweak bar's mount: the pre-paint script (as server HTML, so the parser runs it and React never renders a script), the page layers and the wet-ink filter the site and its controls share, and the lazy loader. */
export function TweakMount() {
  return (
    <>
      <div hidden dangerouslySetInnerHTML={{ __html: `<script>${PAINT}</script>` }} />
      <div className="tw-fx" aria-hidden="true">
        <div className="tw-fx__warm" />
        <div className="tw-fx__age" />
        <div className="tw-fx__grain" />
        <div className="tw-fx__vignette" />
        <div className="tw-fx__grade" />
        <div className="tw-fx__grid">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="tw-fx__baseline" />
        <div className="tw-fx__canvas" />
      </div>
      <svg
        id="tw-svg"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        style={{ position: 'absolute', width: 0, height: 0 }}
      >
        <filter
          id="tw-bleed"
          x="-5%"
          y="-10%"
          width="110%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={4}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <TweakLoader />
    </>
  )
}
