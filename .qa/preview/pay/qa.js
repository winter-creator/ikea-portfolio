// Payment flow: from PDP 19 (stage 0) forward through the head + 20–24 and back; drive time, line landing, demo start,
// dot error vs the target, PDP 구매하기 tap at the drive start, push progress, demo state per step.
window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvq');const svg=c.querySelector('svg.pvp-lines');const pdp=document.querySelector('.pvd');
const ct=pdp.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;
scrollTo(0,Math.ceil(top+(n-1)*L)+2);await sleep(2600);
const app=c.querySelector('.ikq');const dev=c.querySelector('.pvp-dev');
const T={e1:['.ikq-slot--name',8,.5],e2:['.ikq-slot--tel',8,.5],e3:['.ikq-slot--addr2',8,.5],e4:['.ikq-slot--sum',8,.5],e5:['.ikq-slot--fam',8,.5]};
const pair=window.__grp==='pair';const ids=pair?['e1','e2','e3','e4']:['e1','e2','e3','e4','e5'];const N=ids.length;
const s=parseFloat(app.style.getPropertyValue('--s'))||1;
const expect=(id)=>{const [sel,x,fy]=T[id];const r=dev.querySelector(sel).getBoundingClientRect();return {x:r.left+x*s,y:r.top+r.height*fy}};
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const act=()=>[...c.querySelectorAll('.pvp-group')].findIndex(g=>g.hasAttribute('data-on'));
const run=async(dy,label)=>{
  const arr=[];let land=null,demo=null,hand=null,pushMid=null,lerr=null;const t0=performance.now();
  const Lh=e=>{if(land==null)land={t:performance.now()-t0,step:e.detail}};c.addEventListener('pvp:land',Lh);
  const tick=()=>requestAnimationFrame(()=>setTimeout(()=>{const t=performance.now()-t0;const gs=[...svg.querySelectorAll('g')];let cx=null,cy=null,off=null;
    if(gs.length){const g=gs[gs.length-1];off=+g.querySelector('path').getAttribute('stroke-dashoffset');const ci=gs[0].querySelector('circle');if(ci){cx=+ci.getAttribute('cx');cy=+ci.getAttribute('cy')}}
    const a=act();const dot=dev.querySelector('.pvp-dot');if(demo==null&&land&&(dot.getAnimations().length||app.dataset.g||app.querySelector('.ikq-row[data-focus]')))demo=t;
    if(hand==null&&pdp.querySelector('.pvp-dot').getAnimations().length)hand=t;
    const pu=+getComputedStyle(app).getPropertyValue('--push');if(pushMid==null&&pu>0.01&&pu<0.99)pushMid=Math.round(t);
    if(lerr==null&&land&&t>land.t+170&&cx!=null&&a>=0){const e=expect(ids[a]);lerr=+Math.hypot(cx-e.x,cy-e.y).toFixed(2)}arr.push({t,y:scrollY,off,cx,cy,a,pu,lines:gs.length});if(t<2200)tick();},0));
  const done=new Promise(r=>{tick();setTimeout(r,2300)});wheel(dy);await done;c.removeEventListener('pvp:land',Lh);
  const d=JSON.parse(c.getAttribute('data-auto-done')||'{}');const yEnd=arr[arr.length-1].y;const sEnd=arr.find(x=>Math.abs(x.y-yEnd)<0.5)?.t;
  const a=act();const arrive=arr.find(x=>x.off===0&&x.a===a&&a>=0)?.t;const last=arr[arr.length-1];
  let err=null;if(a>=0&&last.cx!=null){const e=expect(ids[a]);err=+Math.hypot(last.cx-e.x,last.cy-e.y).toFixed(2)}
  return {label,act:a,sc:Math.round(app.querySelector('.ikq-scroll').scrollTop),driveMs:d.ms,scrollEnd:sEnd&&Math.round(sEnd),lineArrive:arrive&&Math.round(arrive),land:land&&Math.round(land.t),demoStart:demo&&Math.round(demo),dotErrPx:lerr,dotErrEnd:err,lines:last.lines,pdpTapAt:hand&&Math.round(hand),pushFirstMid:pushMid,pushEnd:+last.pu.toFixed(3),g:app.dataset.g||''};
};
const out=[];
for(let k=0;k<N+1;k++){out.push(await run(100,'fwd'+k));await sleep(k===0?600:3200)}
for(let k=0;k<N+1;k++){out.push(await run(-100,'rev'+k));await sleep(900)}
await sleep(1500);
out.push({backOnPdp:[...pdp.querySelectorAll('.pvp-group')].findIndex(g=>g.hasAttribute('data-on')),pdpG:pdp.querySelector('.ikd').dataset.g||null,pdpDemo:pdp.querySelector('.ikd').hasAttribute('data-demo'),pdpTop:Math.round(pdp.querySelector('.ikd-scroll').scrollTop),paySc:Math.round(app.querySelector(".ikq-scroll").scrollTop),pushAfterReturn:getComputedStyle(app).getPropertyValue('--push')});
window.__res=JSON.stringify(out);
}catch(e){window.__res='ERR '+e.stack}})();1
