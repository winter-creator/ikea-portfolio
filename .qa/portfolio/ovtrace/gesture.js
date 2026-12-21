// gesture.js — one 12-event wheel gesture (dir = window.__dir), wait until scroll settles; window.__res = section@y
window.__res=null;(async()=>{const sl=m=>new Promise(r=>setTimeout(r,m));const dy=window.__dir||40;
const SECS=[['cover','.sc .hy-cover'],['showcase','.sc .sc-b'],['overview','.sc .ov'],['desk','.dsk']];
const at=()=>{const y=innerHeight/2;let n='-';for(const[k,q]of SECS){const e=document.querySelector(q);if(!e)continue;const r=e.getBoundingClientRect();if(r.top<=y&&r.bottom>=y)n=k}return n};
const lf=[];let last=0,run=true;const raf=t=>{if(last&&t-last>50)lf.push(Math.round(t-last));last=t;if(run)requestAnimationFrame(raf)};requestAnimationFrame(raf);
for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sl(16)}
const t0=performance.now();let tE=t0,ly=scrollY;while(performance.now()-t0<4500){await sl(50);if(Math.abs(scrollY-ly)>0.5){ly=scrollY;tE=performance.now()}if(performance.now()-tE>400&&performance.now()-t0>1300)break}
run=false;window.__res=at()+'@'+Math.round(scrollY)+' long='+JSON.stringify(lf)})();1
