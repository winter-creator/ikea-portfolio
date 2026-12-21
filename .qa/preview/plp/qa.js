window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvl');const svg=c.querySelector('svg.pvp-lines');const cat=document.querySelector('.pvc');
const ct=cat.querySelector('.pvp-railtrack');const n=3;const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;
scrollTo(0,Math.ceil(top+(n-1)*L)+2);await sleep(2600);
const app=c.querySelector('.ikp');const dev=c.querySelector('.pvp-dev');
const T={p1:['.ikp-slot--sub',14,.5],p2:['.ikp-slot--info',6,.5],p3:['.ikp-slot--card',22,.5]};
const s=parseFloat(app.style.getPropertyValue('--s'))||1;
const expect=(id)=>{const [sel,x,fy]=T[id];const r=dev.querySelector(sel).getBoundingClientRect();return {x:r.left+x*s,y:r.top+r.height*fy}};
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const act=()=>[...c.querySelectorAll('.pvp-group')].findIndex(g=>g.hasAttribute('data-on'));
const run=async(dy,label)=>{
  const arr=[];let land=null,demo=null,hand=null,pushMid=null;const t0=performance.now();
  const Lh=e=>{if(land==null)land={t:performance.now()-t0,step:e.detail}};c.addEventListener('pvp:land',Lh);
  const tick=()=>requestAnimationFrame(()=>setTimeout(()=>{const t=performance.now()-t0;const gs=[...svg.querySelectorAll('g')];const g=gs[gs.length-1];let off=null,cx=null,cy=null;if(g&&gs.length===1){off=+g.querySelector('path').getAttribute('stroke-dashoffset');const ci=g.querySelector('circle');if(ci){cx=+ci.getAttribute('cx');cy=+ci.getAttribute('cy')}}
    const a=act();const dot=dev.querySelector('.pvp-dot');if(demo==null&&land&&(dot.getAnimations().length||app.dataset.g))demo=t;
    if(hand==null&&cat.querySelector('.ikc-pill[data-open]'))hand=t;
    const pu=+getComputedStyle(app).getPropertyValue('--push');if(pushMid==null&&pu>0.01&&pu<0.99)pushMid=Math.round(t);
    arr.push({t,y:scrollY,off,cx,cy,a,pu});if(t<2200)tick();},0));
  const done=new Promise(r=>{tick();setTimeout(r,2300)});wheel(dy);await done;c.removeEventListener('pvp:land',Lh);
  const d=JSON.parse(c.getAttribute('data-auto-done')||'{}');const yEnd=arr[arr.length-1].y;const sEnd=arr.find(x=>Math.abs(x.y-yEnd)<0.5)?.t;
  const a=act();const arrive=arr.find(x=>x.off===0&&x.a===a&&a>=0)?.t;
  let err=null;if(a>=0){const last=arr[arr.length-1];const e=expect('p'+(a+1));if(last.cx!=null)err=+Math.hypot(last.cx-e.x,last.cy-e.y).toFixed(2)}
  return {label,act:a,driveMs:d.ms,scrollEnd:sEnd&&Math.round(sEnd),lineArrive:arrive&&Math.round(arrive),land:land&&Math.round(land.t),demoStart:demo&&Math.round(demo),dotErrPx:err,catCardOpenAt:hand&&Math.round(hand),pushFirstMid:pushMid,pushEnd:arr[arr.length-1].pu};
};
const out=[];
for(let k=0;k<4;k++){out.push(await run(100,'fwd'+(k+1)));await sleep(k===0?600:3000)}
for(let k=0;k<4;k++){out.push(await run(-100,'rev'+(k+1)));await sleep(900)}
out.push({catOpenAfterReturn:!!cat.querySelector('.ikc-pill[data-open]')});
window.__res=JSON.stringify(out);
}catch(e){window.__res='ERR '+e.stack}})();1
