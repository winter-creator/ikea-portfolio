window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const out=[];
for(const [k,sel,n] of [['home','section.pva',8],['cat','.pvc',3],['plp','.pvl',3]]){const sec=document.querySelector(sel);const svg=sec.querySelector('svg.pvp-lines');const scr=sec.querySelector('.ika-screen');
 const h=sec.querySelector('.pva-head');scrollTo(0,Math.ceil(scrollY+h.getBoundingClientRect().top));await sleep(1500);
 const steps=new Set();for(let i=0;i<n;i++){const t0=performance.now();let maxY=-1e9,minY=1e9;
  await wheel(100);
  while(performance.now()-t0<2300){await new Promise(r=>requestAnimationFrame(r));const sr=scr.getBoundingClientRect();const s=sr.width/390;
   svg.querySelectorAll('path').forEach(p=>{const m=p.getAttribute('d').match(/H([\d.]+)$/)||p.getAttribute('d').match(/V([\d.]+)$/);const ys=[...p.getAttribute('d').matchAll(/V([\d.]+)/g)].map(x=>+x[1]);const ey=ys[ys.length-1];if(ey!=null){const ly=(ey-sr.top)/s;maxY=Math.max(maxY,ly);minY=Math.min(minY,ly)}})}
  const sr=scr.getBoundingClientRect();const s=sr.width/390;const dots=[...svg.querySelectorAll('circle')].map(c=>[+((+c.getAttribute('cx')-sr.left)/s).toFixed(1),+((+c.getAttribute('cy')-sr.top)/s).toFixed(1)]);
  out.push({k,step:i+1,dots,headMaxY:+maxY.toFixed(1),headMinY:+minY.toFixed(1)});await sleep(400)}}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
