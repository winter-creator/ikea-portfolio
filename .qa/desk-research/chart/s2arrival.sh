#!/usr/bin/env bash
# Stage 01 → 02 one gesture; per-frame head/row opacity, translate and highlight progress. args: W H URL
W=${1:-1920}; H=${2:-1080}; URL=${3:-"http://localhost:3000/proto/showcase?at=s1"}
S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null; ab open "$URL" >/dev/null; ab wait 4000 >/dev/null
ab eval '(()=>{const q=s=>document.querySelector(s);const inn=q("[data-drr] .dsk__in");const s2=q("[data-drr] .dsk__s2");const head=s2.querySelector(".dsk-group");const rows=[...s2.querySelectorAll(".dsk-vs__row")];const R=[];let t0=0;
const f=()=>{const now=performance.now();if(inn.dataset.autoState==="running"&&!t0)t0=now;if(t0){const hs=getComputedStyle(head);R.push({t:Math.round(now-t0),st:inn.dataset.autoState,top:+(s2.getBoundingClientRect().top/innerHeight).toFixed(3),h:[+(+hs.opacity).toFixed(3),hs.translate],r:rows.map(r=>{const c=getComputedStyle(r);const st=r.querySelector(".dsk-strong");return [+(+c.opacity).toFixed(3),c.translate,st?parseFloat(getComputedStyle(st).backgroundSize):null]})})}if(!t0||now-t0<3500)requestAnimationFrame(f)};requestAnimationFrame(f);window.__R=R;window.__t0=()=>t0;
window.__stream=(ms,d0)=>new Promise(res=>{const s=performance.now();const id=setInterval(()=>{const t=performance.now()-s;if(t>ms){clearInterval(id);res();return}(document.elementFromPoint(innerWidth/2,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:Math.max(1,d0*Math.exp(-t/900)),bubbles:true,cancelable:true}))},30)});return 1})()' >/dev/null
ab eval 'window.__stream(1500,120).then(()=>1)' >/dev/null; sleep 5; ab eval "$(cat "$(dirname "$0")/s2extract.js")"
