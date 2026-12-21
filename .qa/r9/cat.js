// cat.js — Category order + Category → PLP hand-off on /proto/portfolio
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sec=document.querySelector('.pvc');const app=()=>sec.querySelector('.ikc');
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const snap=()=>({live:[...sec.querySelectorAll('.pv-note[data-live="1"] .pv-note__n')].map(e=>e.textContent).join('+'),tab:app()?.querySelector('.ikc-tab[aria-selected="true"]')?.textContent,open:!!app()?.querySelector('.ikc-pill[data-open]'),prodLine:app()?.querySelector('.ikc-slot--prod')?1:0,dot:+getComputedStyle(sec.querySelector('.pvp-dot')).opacity>0.5});
// go to Main home last stage (bridge), then gesture through Category
const mh=document.querySelector('.pv-final > section');const t=mh.querySelector('.pvp-railtrack');const n=+getComputedStyle(t).getPropertyValue('--n');const top=Math.ceil(scrollY+t.getBoundingClientRect().top);const L=(t.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+(n-1)*L)+2);await sleep(2500);
const out=[];
for(let k=0;k<4;k++){await wheel(40);const tl=[];let last='';const t0=performance.now();while(performance.now()-t0<3800){const s=JSON.stringify(snap());if(s!==last){tl.push([Math.round(performance.now()-t0),s]);last=s}await sleep(40)}out.push({k,tl:tl.slice(0,14)})}
// hand-off: sample from before the gesture (every frame-ish) through the drive
const tl=[];const t0=performance.now();let on=true;(async()=>{while(on){const d=sec.querySelector(".pvc-dev").getBoundingClientRect();const tr=new DOMMatrix(getComputedStyle(app().querySelector(".ikc-track")).transform).m41;tl.push([Math.round(performance.now()-t0),snap().tab,snap().open,Math.round(d.top),Math.round(tr),Math.round(scrollY)]);await sleep(40)}})();
await wheel(40);await sleep(2200);on=false;
out.push({handoff:tl});
const from=document.querySelector('.pvl .ikc');out.push({plpFrom:{tab:from?.querySelector('.ikc-tab[aria-selected="true"]')?.textContent,open:!!from?.querySelector('.ikc-pill[data-open]')}});
// back: one gesture up into Category 11
await wheel(-40);await sleep(3500);out.push({back:snap()});
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
