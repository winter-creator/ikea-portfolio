// probe.js — (1) what animation keeps running in Main home while another part is active; (2) PDP 17 → 16 → 15 reverse:
// device scrollTop + line end every 50 ms after each gesture.
window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const out={};
const main=document.querySelector('section.pva:not(.pvc):not(.pvl):not(.pvd):not(.pvq)');
const pdp=document.querySelector('.pvd');const ct=pdp.querySelector('.pvp-railtrack');
const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;
scrollTo(0,Math.ceil(top+2*L)+2);await sleep(3000);
out.mainAnims=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&main.contains(t)&&a.playState==='running'}).map(a=>{const t=a.effect.target;return {type:a.constructor.name,name:a.animationName||a.transitionProperty||a.id||'',el:t.tagName+'.'+String(t.className).slice(0,60),iter:a.effect.getTiming().iterations,dur:a.effect.getTiming().duration}});
const sc=()=>[...pdp.querySelectorAll('.ika-scroll:not([hidden])')].find(e=>!e.closest('[inert]'));
const end=()=>{const c=pdp.querySelector('svg.pvp-lines g circle');return c?+(+c.getAttribute('cy')).toFixed(1):null};
const trace=async(dy)=>{const rows=[];const t0=performance.now();const w=wheel(dy);for(let i=0;i<60;i++){rows.push([Math.round(performance.now()-t0),Math.round(scrollY),Math.round(sc().scrollTop),end(),pdp.querySelector('.pv-note[data-live="1"] .pv-note__n')?.textContent||''].join(' '));await sleep(50)}await w;return rows};
out.at17=[Math.round(sc().scrollTop),end()];
out.to16=await trace(-40);out.to15=await trace(-40);
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
