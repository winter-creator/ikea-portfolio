// walk.js — 9-section portfolio (Closing added 2026-12-23) (/proto/portfolio): one 12-event wheel gesture per step, top → end → top.
// Per step: section in view (by the viewport centre), Preview part + live note, dy, movement duration, active drive
// states (data-auto-state=running seen during the step), lines inside device (Preview), others' running animations.
window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SECS=[['cover','.sc .hy-cover'],['showcase','.sc .sc-b'],['overview','.sc .ov'],['desk','.dsk'],['ur','[data-urs]'],['us','[data-usr]'],['insight','.isf'],['pv-main','.pv-final > section:nth-of-type(1)'],['pv-cat','.pvc'],['pv-plp','.pvl'],['pv-pdp','.pvd'],['pv-pay','.pvq'],['closing','.cl-final .cl']];
const els=SECS.map(([n,q])=>[n,document.querySelector(q)]);
const missing=els.filter(e=>!e[1]).map(e=>e[0]);
const at=()=>{const y=innerHeight/2;const hit=els.filter(([,e])=>e).filter(([,e])=>{const r=e.getBoundingClientRect();return r.top<=y&&r.bottom>=y}).map(([n])=>n);return hit[hit.length-1]||'-'};
const note=()=>{const s=document.querySelector('.pv-final');if(!s)return '';const n=[...s.querySelectorAll('.pv-note[data-live="1"] .pv-note__n')].map(e=>e.textContent);return n.join('+')};
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const drives=()=>[...document.querySelectorAll('[data-auto-state]')].filter(e=>e.dataset.autoState==='running').map(e=>(e.className&&String(e.className).split(' ')[0])||e.tagName);
scrollTo(0,0);await sleep(2500);
const out=[{missing,docH:document.documentElement.scrollHeight}];
const done=()=>new Map([...document.querySelectorAll('[data-auto-done]')].map(e=>[e,e.getAttribute('data-auto-done')+'|'+(e.getAttribute('data-auto-run')||'')]));
const step=async(dy,label)=>{const d0=done();const y0=scrollY;const t0=performance.now();let tS=null,tE=null,last=y0;const run=new Set();
 const mon=setInterval(()=>{const y=scrollY,t=performance.now();if(Math.abs(y-last)>0.5){if(tS==null)tS=t;tE=t;last=y}drives().forEach(d=>run.add(d))},8);
 await wheel(dy);while(performance.now()-t0<4500){await sleep(50);if(performance.now()-(tE||t0)>400&&performance.now()-t0>1300)break}
 clearInterval(mon);await sleep(150);
 const hook=[...done()].filter(([e,v])=>d0.get(e)!==v).map(([e,v])=>{const [a,b]=v.split('|');let A={},B={};try{A=JSON.parse(a)}catch{}try{B=JSON.parse(b)}catch{}return {dur:B.dur,ms:A.ms}});
 return {label,hook,sec:at(),note:note(),dy:Math.round(scrollY-y0),ms:tS&&tE?Math.round(tE-tS):0,y:Math.round(scrollY),drv:[...run].join(',')}};
const max=()=>document.documentElement.scrollHeight-innerHeight;
for(let k=0;k<220;k++){const r=await step(40,'f'+k);out.push(r);if(scrollY>=max()-1&&r.dy===0)break}
for(let k=0;k<260;k++){const r=await step(-40,'r'+k);out.push(r);if(scrollY<=1)break}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
