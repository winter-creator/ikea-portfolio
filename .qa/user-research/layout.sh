#!/usr/bin/env bash
# per variant: section height, page overflow, clipped text, VOC verbatim (all 12 reachable). args: W H [media]
W=$1; H=$2; MEDIA=${3:-light}
ab(){ agent-browser --session urr "$@" 2>/dev/null; }
V=$(cat "C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/user-research/voc.json")
ab set media $MEDIA >/dev/null; ab set viewport $W $H >/dev/null
for o in original a b c d; do
ab open "http://localhost:3000/proto/user-research/refinement?opt=$o&at=ur" >/dev/null; ab wait 2500 >/dev/null
ab eval "(async()=>{const V=$V;const N=t=>t.replace(/\\s+/g,' ').trim();const s=document.querySelector('[data-urr]');
const vis=[...s.querySelectorAll('*')].filter(e=>!e.closest('[aria-hidden=true]'));
// clipped text: element whose content overflows its box (not intentional scrollers / original clamp)
const clip=vis.filter(e=>e.matches('p,h3,h4,blockquote,button')&&!e.matches('.uro-card__b')&&(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2)).map(e=>e.className+':'+e.textContent.slice(0,12));
let found=[];
if('$o'==='d'){for(let i=0;i<12;i++){s.querySelectorAll('.urd-list button')[i].click();await new Promise(r=>setTimeout(r,60));const q=s.querySelector('.urd-quote');found.push(N(q.innerText).includes(N(V[i][0]))&&N(q.innerText).includes(N(V[i][1])))}}
else{const real=[...s.querySelectorAll('.uro-card,.ura-set-wrap:not([aria-hidden]) .ura-card,.ura-grid .ura-card,.urb-item,.urc-item')];found=V.map(([t,b])=>real.some(c=>N(c.textContent).includes(N(t))&&N(c.textContent).includes(N(b))))}
const r=s.getBoundingClientRect();const armedHidden=s.querySelectorAll('[data-armed]:not([data-in])').length;
// original: which cards are inside the viewport horizontally
const offscreen=[...s.querySelectorAll('.uro-card')].filter(c=>{const b=c.getBoundingClientRect();return b.right>innerWidth||b.left<0}).map(c=>c.querySelector('.uro-card__t').textContent);
const truncated=[...s.querySelectorAll('.uro-card__b')].filter(p=>p.scrollHeight>p.clientHeight+1).length;
return JSON.stringify({o:'$o',h:Math.round(r.height),vh:innerHeight,pageOverflowX:document.documentElement.scrollWidth-innerWidth,voc12:found.filter(Boolean).length,clip,armedHidden,still:s.dataset.still||null,offscreen,truncated,stream:s.querySelectorAll('.ura-row').length,grid:s.querySelectorAll('.ura-grid').length})})()"
done
