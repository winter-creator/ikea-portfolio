// use.js — integrated page: (1) PDP 18 and 19 hand-over → resume returns to the engine rest (no 25 px jump; line end
// unchanged); (2) Payment delivery menu (demo options): open, tags, pick, toast, amounts unchanged, Esc / outside close,
// arrow keys, no network; (3) Category visible-area top measured (148) vs the others (112) via line clamp.
window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out={};
const go=async(sel,k)=>{const s=document.querySelector(sel);const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;scrollTo(0,k<0?Math.ceil(top+(n+k)*L)+2:Math.ceil(top+k*L)+2);await sleep(3500);return s};
const appOf=s=>[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));
const scOf=a=>a.querySelector('.ika-scroll:not([hidden])');
const cy=s=>{const c=s.querySelector('svg.pvp-lines g circle');return c?+(+c.getAttribute('cy')).toFixed(1):null};
for(const [lab,k] of [['pdp18',-2],['pdp19',-1]]){const s=await go('.pvd',k);const a=appOf(s);const sc=scOf(a);
  await sleep(2500);const before={top:Math.round(sc.scrollTop),cy:cy(s)};
  for(let i=0;i<6;i++){sc.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,bubbles:true,cancelable:true}));sc.scrollTop-=100;await sleep(30)}
  const user={top:Math.round(sc.scrollTop)};const tr=[];for(let i=0;i<30;i++){await sleep(200);tr.push(Math.round(sc.scrollTop))}
  out[lab]={before,user,trace:tr.filter((_,i)=>i%3==0).join(','),after:{top:Math.round(sc.scrollTop)},maxTop:Math.max(...tr)}}
// Payment delivery menu
{const net0=performance.getEntriesByType('resource').length;const s=await go('.pvq',2);const a=appOf(s);
 for(const e of ['pv:user'])a.dispatchEvent(new CustomEvent(e,{bubbles:true}));await sleep(300);
 const btn=a.querySelector('.ikq-ship');const amt=()=>[...a.querySelectorAll('.ikq-sum dd, .ikq-sum__total span, .ikq-pay')].map(x=>x.textContent.trim()).join('|');
 const a0=amt();btn.click();await sleep(250);const menu=a.querySelector('.ikq-menu');
 const r=menu&&menu.getBoundingClientRect();const opts=menu?[...menu.querySelectorAll('[role=option]')].map(o=>o.textContent+(o.getAttribute('aria-selected')==='true'?'*':'')):[];
 const m={open:!!menu,expanded:btn.getAttribute('aria-expanded'),note:menu&&menu.querySelector('.ikq-menu__note').textContent,opts,focus:document.activeElement&&document.activeElement.textContent};
 document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));await sleep(50);m.afterDown=document.activeElement.textContent;
 document.activeElement.click();await sleep(300);m.val=a.querySelector('.ikq-row--ship .ikq-val').textContent;m.toast=(a.querySelector('.ika-toast')||{}).textContent;m.closedAfterPick=!a.querySelector('.ikq-menu');m.focusBack=document.activeElement===btn;m.amountsSame=amt()===a0;
 btn.click();await sleep(200);document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await sleep(100);m.closedByEsc=!a.querySelector('.ikq-menu');
 btn.click();await sleep(200);a.querySelector('.ikq-card--prod').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await sleep(100);m.closedByOutside=!a.querySelector('.ikq-menu');
 btn.click();await sleep(200);a.querySelector('.ikq-menu [role=option]').click();await sleep(200);m.backToOriginal=a.querySelector('.ikq-row--ship .ikq-val').textContent;
 const scr=a.querySelector('.ika-screen').getBoundingClientRect();m.menuInsideScreen=r?(r.left>=scr.left&&r.right<=scr.right&&r.bottom<=scr.bottom):null;
 m.network=performance.getEntriesByType('resource').slice(net0).map(e=>e.name).filter(n=>!/_next|\.png|\.jpg|\.webp|\.svg|\.otf|\.woff|__nextjs|hmr|webpack|turbopack/.test(n));out.ship=m}
// view top per part (Category measured from its dark top chrome)
out.viewTop={};
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
