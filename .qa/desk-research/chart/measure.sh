#!/usr/bin/env bash
# Overview → Stage 01 one gesture; per-frame chart exposure + fill. args: W H URL
W=${1:-1920}; H=${2:-1080}; URL=${3:-"http://localhost:3000/proto/showcase?at=overview"}
S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "$URL" >/dev/null; ab wait 3000 >/dev/null
ab eval '(()=>{const q=s=>document.querySelector(s);const sec=q("[data-drr]");const u=q("[data-drr] .dsk-units");const rec=[];let t0=0,run=false;
const f=()=>{const now=performance.now();const st=sec.dataset.autoState;if(st==="running"&&!t0)t0=now;const r=u.getBoundingClientRect();const vh=innerHeight;
const vis=Math.max(0,Math.min(1,(vh-r.top)/r.height));rec.push({t:t0?Math.round(now-t0):-1,st,vis:+vis.toFixed(3),n:+(getComputedStyle(u).getPropertyValue("--n")||0),top:Math.round(sec.getBoundingClientRect().top)});if(rec.length<1000)requestAnimationFrame(f)};requestAnimationFrame(f);
window.__rec=rec;window.__stream=(ms,d0)=>new Promise(res=>{const s=performance.now();const id=setInterval(()=>{const t=performance.now()-s;if(t>ms){clearInterval(id);res();return}const d=Math.max(1,d0*Math.exp(-t/900));(document.elementFromPoint(innerWidth/2,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:d,bubbles:true,cancelable:true}))},30)});return 1})()' >/dev/null
ab eval 'window.__stream(3500,120).then(()=>new Promise(r=>setTimeout(r,2500))).then(()=>{const R=window.__rec.filter(x=>x.t>=0);const first=(p)=>{const x=R.find(p);return x?x.t:null};
const arr=first(x=>x.t>0&&x.st!=="running");
return JSON.stringify({firstCellIn:first(x=>x.vis>0),vis30:first(x=>x.vis>=.3),vis50:first(x=>x.vis>=.5),vis100:first(x=>x.vis>=1),n1:first(x=>x.n>0),n21:first(x=>x.n>=21),n42:first(x=>x.n>=41.99),arrival:arr,nAtArrival:(R.find(x=>x.t>=arr)||{}).n,end:R[R.length-1]})})'
