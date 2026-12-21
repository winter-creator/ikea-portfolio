// PDP → Payment continuity: the PDP device at the hand-off vs the inert PDP screen under the push (same scrollTop,
// same size option / price), sampled during the forward drive; then the reverse.
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvq');const pdp=document.querySelector('.pvd');const app=c.querySelector('.ikq');
const ct=pdp.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const L=(ct.offsetHeight-innerHeight)/n;
scrollTo(0,Math.ceil(scrollY+ct.getBoundingClientRect().top+(n-1)*L)+2);await sleep(2800);
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const pdpTop=()=>Math.round(pdp.querySelector('.ikd-scroll').scrollTop);const fromTop=()=>Math.round(app.querySelector('.ikq-from .ikd-scroll')?.scrollTop??-1);
const r={atRest:{pdpTop:pdpTop(),fromTop:fromTop()},samples:[]};
wheel(100);const t0=performance.now();
while(performance.now()-t0<1300){await sleep(100);r.samples.push({t:Math.round(performance.now()-t0),push:+(+getComputedStyle(app).getPropertyValue('--push')).toFixed(3),pdpTop:pdpTop(),fromTop:fromTop(),ctaAnim:pdp.querySelector('.ikd-buy__cta').getAnimations().length})}
window.__res=JSON.stringify(r)}catch(e){window.__res='ERR '+e.stack}})();1
