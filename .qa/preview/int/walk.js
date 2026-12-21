// walk.js — integrated Preview (/proto/preview): one gesture per stage, forward through all 5 parts, then back.
// Per stage: drive ms, part + active note numbers, line end (cx, cy) at land and +600 ms (stability), inside the device,
// demo state of the active part, and activity left running in the OTHER parts (animations, data-g, data-demo).
window.__res=null;window.__log=[];(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const secs=[...document.querySelectorAll('section.pva')];const name=s=>s.classList.contains('pvq')?'pay':s.classList.contains('pvd')?'pdp':s.classList.contains('pvl')?'plp':s.classList.contains('pvc')?'cat':'main';
scrollTo(0,0);await sleep(1500);
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const activeSec=()=>{const y=innerHeight/2;return secs.find(s=>{const r=s.getBoundingClientRect();return r.top<=y&&r.bottom>=y})};
const other=(cur)=>secs.filter(s=>s!==cur).map(s=>{const app=[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));
  const run=s.getAnimations?0:0;let n=0;for(const a of document.getAnimations()){const t=a.effect&&a.effect.target;if(t&&s.contains(t)&&a.playState==='running'&&!(a instanceof CSSTransition))n++}
  const g=app&&(app.getAttribute('data-g')||(app.querySelector('[data-g]')||{}).getAttribute?.('data-g'));const dm=app&&(app.hasAttribute('data-demo')||!!app.querySelector('[data-demo]'));
  return (n||g||dm)?name(s)+':a'+n+(g?':g='+g:'')+(dm?':demo':''):null}).filter(Boolean);
const step=async(dy,label)=>{const y0=scrollY;const t0=performance.now();let tS=null,tE=null,last=y0,lastT=t0;
  const mon=setInterval(()=>{const y=scrollY;const t=performance.now();if(Math.abs(y-last)>0.5){if(tS==null)tS=t;tE=t;last=y}},8);
  await wheel(dy);let still=0;while(performance.now()-t0<4000){await sleep(50);if(performance.now()-(tE||t0)>350&&performance.now()-t0>1300)break}
  clearInterval(mon);const s=activeSec();const nm=s?name(s):'-';
  const on=s?[...s.querySelectorAll('.pv-note[data-live="1"] .pv-note__n')].map(e=>e.textContent).join('+'):'';
  const svg=s&&s.querySelector('svg.pvp-lines');const end=()=>{const gs=svg?[...svg.querySelectorAll('g')]:[];const out=[];for(const g of gs){const c=g.querySelector('circle');if(c&&getComputedStyle(g).opacity!=='0'&&g.style.opacity!=='0')out.push([+(+c.getAttribute('cx')).toFixed(1),+(+c.getAttribute('cy')).toFixed(1)])}return out};
  const e1=end();await sleep(600);const e2=end();
  const dev=s&&s.querySelector('.pvp-dev');const dr=dev&&dev.getBoundingClientRect();
  const inside=e2.every(([x,y])=>dr&&x>=dr.left-2&&x<=dr.right+2&&y>=dr.top&&y<=dr.bottom);
  const drift=e1.length&&e2.length?Math.max(...e1.map((p,i)=>e2[i]?Math.hypot(p[0]-e2[i][0],p[1]-e2[i][1]):0)):0;
  const app=s&&[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));
  const row={label,part:nm,notes:on,driveMs:tS&&tE?Math.round(tE-tS):0,dy:Math.round(scrollY-y0),lines:e2.length,end:e2[0]||null,drift:+drift.toFixed(1),inside,demoG:app?(app.getAttribute('data-g')||''):'',others:other(s),off:secs.filter(x=>x.hasAttribute('data-off')).map(name).join(',')};
  window.__log.push(row);return row};
const out=[];let k=0;let prev=-1;
for(;k<60;k++){const y=scrollY;const r=await step(40,'f'+k);out.push(r);if(Math.abs(scrollY-y)<2&&k>0)break}
const nf=out.length;
{const raf0=window.requestAnimationFrame;let c=0;window.requestAnimationFrame=f=>{c++;return raf0.call(window,f)};await sleep(1000);window.requestAnimationFrame=raf0;out.push({label:'rafPerSecAtEnd',n:c,others:[]})}
for(let j=0;j<60;j++){const y=scrollY;const r=await step(-40,'r'+j);out.push(r);if(scrollY<2||Math.abs(scrollY-y)<2&&j>0)break}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
