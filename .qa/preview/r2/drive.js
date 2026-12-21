window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sec=document.querySelector('.pvp');const svg=document.querySelector('svg.pvp-lines');
const top=Math.ceil(scrollY+sec.getBoundingClientRect().top);
scrollTo(0,top);await sleep(1500);
const wheel=async(dy,n=12)=>{for(let i=0;i<n;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const act=()=>[...document.querySelectorAll('.pvp-group')].findIndex(g=>g.hasAttribute('data-on'));
const log=[];
let landT=null;sec.addEventListener('pvp:land',e=>{landT=performance.now();});
for(let k=0;k<8;k++){ // 7 forward gestures (head->6 steps) + 1 at the end (native)
  const y0=scrollY;const t0=performance.now();landT=null;let demo=null;
  await wheel(100);
  const actAfterInput=act();
  await sleep(1600);
  const run=JSON.parse(sec.getAttribute('data-auto-run')||'{}');const done=JSON.parse(sec.getAttribute('data-auto-done')||'{}');
  const lines=[...svg.querySelectorAll('g')].length;
  const dotAnim=document.querySelector('.pvp-dot').getAnimations().length>0||document.querySelector('.pvp-thumb').getAnimations().length>0;
  log.push({g:k,act:actAfterInput+'→'+act(),dy:Math.round(scrollY-y0),stage:done.stage,ms:done.ms,land:landT?Math.round(landT-t0):null,lines,demo:dotAnim});
  await sleep(400);
}
// back one
const y0=scrollY;await sleep(300);await wheel(-100);await sleep(1600);log.push({back:true,act:act(),dy:Math.round(scrollY-y0)});
window.__res=JSON.stringify(log);
}catch(e){window.__res='ERR '+e.stack}})();1
