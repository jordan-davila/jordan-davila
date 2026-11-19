import { TweakLoader } from './TweakLoader'

const DEV = process.env.NODE_ENV !== 'production'

// Before the first paint: re-applies the last values the bar wrote (custom properties, attributes and rules), so a
// reload shows the tweaked page at once. It does nothing unless the bar is enabled.
const PAINT = `(function(){try{var d=document.documentElement,l=localStorage,q=location.search;if(/[?&]tweaks=0/.test(q))return;if(!${DEV}&&l.getItem('nijimi-tweaks-on')!=='1'&&!/[?&]tweaks/.test(q))return;var p=JSON.parse(l.getItem('nijimi-tweaks-paint-v1')||'null');if(!p)return;p.s.forEach(function(e){d.style.setProperty(e[0],e[1])});p.a.forEach(function(e){d.setAttribute(e[0],e[1])});if(p.r){var t=document.createElement('style');t.id='tw-rules';t.textContent=p.r;document.head.appendChild(t)}}catch(e){}})()`

/** The tweak bar's mount: the pre-paint script (as server HTML, so the parser runs it and React never renders a script) and the lazy loader. */
export function TweakMount() {
  return (
    <>
      <div hidden dangerouslySetInnerHTML={{ __html: `<script>${PAINT}</script>` }} />
      <TweakLoader />
    </>
  )
}
