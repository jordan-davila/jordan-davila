import { INK_LOAD } from '@/lib/ink/load'
import { INK_WIDTHS } from '@/lib/ink/sizes'
import { INK_TUNING } from '@/lib/ink/tuning'

const blur = Object.fromEntries(Object.entries(INK_TUNING.kinds).map(([kind, tune]) => [kind, tune.mapBlur]))

/** Runs once, at the end of the page's markup and before any other script has arrived: asks for the files of the two largest plates on the first screen, at the size the stage will draw them. With an opening, the page's character goes first. The stage takes the answers from `window.__inkEarly`; the arithmetic is that of `size` and `acquire` in `lib/ink/plates.ts`. */
export const FIRST_INK_SCRIPT = `(function(){try{if(/[?&](ink|koi)=off/.test(location.search)||document.documentElement.dataset.ink==='off')return;var W=innerWidth,H=innerHeight,D=Math.min(devicePixelRatio||1,2),run=document.documentElement.dataset.preload==='run',steps=${JSON.stringify(INK_WIDTHS)},blur=${JSON.stringify(blur)},early=window.__inkEarly={},found=[];
document.querySelectorAll('#main [data-ink-src]').forEach(function(e){var s=e.dataset,b=e.getBoundingClientRect(),area=Math.max(0,Math.min(b.right,W)-Math.max(b.left,0))*Math.max(0,Math.min(b.bottom,H)-Math.max(b.top,0));if(area<400)return;var mark=run&&/^(title|num)-/.test(s.inkPlate)&&s.inkTone==='ink'&&!s.inkFlip&&!s.inkRotate&&s.inkLayer!=='under';if(mark)run=false;found.push([mark?1e9:area,s,b])});
found.sort(function(a,b){return b[0]-a[0]});
found.slice(0,2).forEach(function(f,i){var s=f[1],b=f[2],z=s.inkSize.split(' '),w=+z[0],ratio=w/z[1],q=Math.abs(Math.round((+s.inkRotate||0)/90)%2),bw=q?b.height:b.width,bh=q?b.width:b.height,iw=(s.inkFit==='cover')===(bw/bh>ratio)?bw:bh*ratio;if(f[0]===1e9)iw=Math.max(iw,Math.min(Math.min(W,H)*(W<H?0.56:0.48),460,H*0.56*ratio));var need=iw*D*(D>1.5&&/painting|texture|ground/.test(s.inkKind)?${INK_LOAD.coarse}:1);
var ask=function(url,full,px){if(!url)return;var c=0;for(var j=0;j<steps.length&&!c;j++)if(steps[j]<=full/1.2&&steps[j]>=px)c=steps[j];if(c)url=url.replace('.webp?','.'+c+'.webp?');if(!early[url])(early[url]=fetch(url,{priority:i?'low':'high'})).catch(function(){})};
ask(s.inkSrc,w,need);ask(s.inkArrival,Math.round(w/2),need/2/Math.pow(2,blur[s.inkKind]||0))})}catch(e){}})()`
