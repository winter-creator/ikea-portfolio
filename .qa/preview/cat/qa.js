window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvc');const svg=c.querySelector('svg.pvp-lines');
const mh=document.querySelector('.pvp:not(.pvc)');const mt=mh.querySelector('.pvp-railtrack');
const n=6;const top=Math.ceil(scrollY+mt.getBoundingClientRect().top);const L=(mt.offsetHeight-innerHeight)/n;
scrollTo(0,Math.ceil(top+(n-1)*L)+2);await sleep(2600);
const pair=c.classList.contains('pvc--pair');
const devOf=step=>c.querySelector(`.pvp-dev[data-dev="${pair?(step===1?'R':'L'):'S'}"]`);
const T={c1:['.ikc-slot--prod',14,.5],c2:['.ikc-slot--list',10,.5],c3:['.ikc-slot--icon',30,.5]};
const s=parseFloat(c.querySelector('.ika').style.getPropertyValue('--s'))||1;
const expect=(id,step)=>{const [sel,x,fy]=T[id];const r=devOf(step).querySelector(sel).getBoundingClientRect();return {x:r.left+x*s,y:r.top+r.height*fy}};
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const act=()=>[...c.querySelectorAll('.pvp-group')].findIndex(g=>g.hasAttribute('data-on'));
const run=async(dy,label)=>{
  const arr=[];let land=null,demo=null,hand=null;const t0=performance.now();
  const Lh=e=>{if(land==null)land={t:performance.now()-t0,step:e.detail}};c.addEventListener('pvp:land',Lh);
  const tick=()=>requestAnimationFrame(()=>setTimeout(()=>{const t=performance.now()-t0;const gs=[...svg.querySelectorAll('g')];const g=gs[gs.length-1];let off=null,cx=null,cy=null;if(g&&gs.length===1){off=+g.querySelector('path').getAttribute('stroke-dashoffset');const ci=g.querySelector('circle');if(ci){cx=+ci.getAttribute('cx');cy=+ci.getAttribute('cy')}}
    const a=act();const dot=a>=0?devOf(a).querySelector('.pvp-dot'):null;if(demo==null&&land&&dot&&dot.getAnimations().length)demo=t;
    if(hand==null&&t<40&&false)hand=t;if(hand==null&&label==="fwd1"&&mh.querySelector('.ika-tabbar__sel').style.transform==='translateX(100%)')hand=t;
    arr.push({t,y:scrollY,off,cx,cy,a});if(t<2200)tick();},0));
  const done=new Promise(r=>{const f=()=>{tick();setTimeout(r,2300)};f()});wheel(dy);await done;c.removeEventListener('pvp:land',Lh);
  const d=JSON.parse(c.getAttribute('data-auto-done')||'{}');const yEnd=arr[arr.length-1].y;const sEnd=arr.find(x=>Math.abs(x.y-yEnd)<0.5)?.t;
  const a=act();const arrive=arr.find(x=>x.off===0&&x.a===a&&a>=0)?.t;
  let err=null;if(a>=0){const last=arr[arr.length-1];const e=expect('c'+(a+1),a);if(last.cx!=null)err=+Math.hypot(last.cx-e.x,last.cy-e.y).toFixed(2)}
  return {label,act:a,driveMs:d.ms,scrollEnd:sEnd&&Math.round(sEnd),lineArrive:arrive&&Math.round(arrive),land:land&&Math.round(land.t),demoStart:demo&&Math.round(demo),dotErrPx:err,handoff:hand&&Math.round(hand)};
};
const stab=async(ms)=>{const pts=[],ds=new Set();const t0=performance.now();while(performance.now()-t0<ms){await new Promise(r=>requestAnimationFrame(r));const ci=svg.querySelector('g:last-child circle');const p=svg.querySelector('g:last-child path');if(ci)pts.push([+ci.getAttribute('cx'),+ci.getAttribute('cy')]);if(p)ds.add(p.getAttribute('d'))}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return {frames:pts.length,dotMove:+Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)).toFixed(2),pathVariants:ds.size}};
const out=[];const stages=c.classList.contains('pvc--intro')?4:3;
for(let k=0;k<stages;k++){out.push(await run(100,'fwd'+(k+1)));if(act()>=0)out[out.length-1].stab=await stab(4500);else await sleep(600)}
for(let k=0;k<stages;k++){out.push(await run(-100,'rev'+(k+1)));await sleep(700)}
out.push({mhSelAfterReturn:mh.querySelector('.ika-tabbar__sel').style.transform});
window.__res=JSON.stringify(out);
}catch(e){window.__res='ERR '+e.stack}})();1
