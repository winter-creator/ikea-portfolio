window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sec=document.querySelector('.pvp');const svg=document.querySelector('svg.pvp-lines');const rail=document.querySelector('.pvp-railtrack');
const note=document.querySelector('.pv-note[data-id="h1"]');
const wheel=async(dy)=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const head=Math.ceil(scrollY+sec.getBoundingClientRect().top);scrollTo(0,head);await sleep(1800);
const sample=(t0,arr)=>new Promise(res=>{const tick=()=>requestAnimationFrame(()=>setTimeout(()=>{const t=performance.now()-t0;const g=svg.querySelector('g');let e=null,off=null;if(g){const d=g.querySelector('path').getAttribute('d');const m=d.match(/^M([\d.]+) ([\d.]+)/);const r=note.getBoundingClientRect();e=Math.max(Math.abs(+m[1]-(Math.round(r.right+12)+.5)),Math.abs(+m[2]-(Math.round(r.top+13)+.5)));off=+g.querySelector('path').getAttribute('stroke-dashoffset')}arr.push({t,y:scrollY,e,off,dot:!!svg.querySelector('circle')});if(t<2000)tick();else res()},0));tick();});
const run=async(dy,label)=>{const arr=[];let land=null,demo=null;const t0=performance.now();const L=e=>{land=performance.now()-t0};sec.addEventListener('pvp:land',L,{once:true});
 const img=document.querySelector('.ika-hero__img img');const p=sample(t0,arr);wheel(dy);
 const dm=setInterval(()=>{if(demo==null&&img.getAnimations().length)demo=performance.now()-t0},5);await p;clearInterval(dm);
 const done=JSON.parse(sec.getAttribute('data-auto-done')||'{}');const runA=JSON.parse(sec.getAttribute('data-auto-run')||'{}');
 // scroll end = first sample where y reached final
 const yEnd=arr[arr.length-1].y;const sEnd=arr.find(a=>Math.abs(a.y-yEnd)<0.5)?.t;
 const arrive=arr.find(a=>a.off===0)?.t;const firstLine=arr.find(a=>a.off!=null&&a.off<1)?.t;
 const maxErr=Math.max(0,...arr.filter(a=>a.e!=null).map(a=>a.e));
 const lastLine=[...arr].reverse().find(a=>a.off!=null)?.t;
 return {label,driveMs:done.ms,scrollEnd:sEnd&&Math.round(sEnd),lineStart:firstLine&&Math.round(firstLine),lineArrive:arrive&&Math.round(arrive),land:land&&Math.round(land),demoStart:demo&&Math.round(demo),maxNoteEndErrPx:maxErr,lineGoneAt:lastLine&&Math.round(lastLine),frames:arr.length};};
const out=[];out.push(await run(100,'head->01'));await sleep(800);out.push(await run(-100,'01->head'));await sleep(800);out.push(await run(100,'head->01 again'));
window.__res=JSON.stringify(out);
}catch(e){window.__res='ERR '+e.stack}})();1
