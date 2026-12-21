window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvd');const svg=c.querySelector('svg.pvp-lines');const plp=document.querySelector('.pvl');
const ct=plp.querySelector('.pvp-railtrack');const L=(ct.offsetHeight-innerHeight)/3;scrollTo(0,Math.ceil(scrollY+ct.getBoundingClientRect().top+2*L)+2);await sleep(2600);
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
await wheel(100);await sleep(2400);
let landT=null;c.addEventListener('pvp:land',()=>{if(landT==null)landT=performance.now()},{once:true});
await wheel(100);
const app=c.querySelector('.ikd');const sc=app.querySelector('.ikd-scroll');const fr=[];const t0=performance.now();
await new Promise(res=>{const f=()=>{const t=performance.now()-t0;const g=svg.querySelector('g');const ci=g?.querySelector('circle');
 fr.push({t,has:!!g,op:g?+g.getAttribute('opacity'):0,cx:ci?+ci.getAttribute('cx'):null,cy:ci?+ci.getAttribute('cy'):null,st:sc.scrollTop,gv:app.dataset.g||'',demo:app.hasAttribute('data-demo')});
 if(t<int(window.__dur||14000))requestAnimationFrame(f);else res()};function int(v){return +v}requestAnimationFrame(f)});
const lt=landT-t0;const after=fr.filter(x=>x.t>lt+200);
const missing=after.filter(x=>!x.has||x.cx==null).length;let maxJump=0,at=null;for(let i=1;i<after.length;i++){const a=after[i-1],b=after[i];if(a.cy!=null&&b.cy!=null){const d=Math.hypot(b.cx-a.cx,b.cy-a.cy);if(d>maxJump){maxJump=d;at=[Math.round(b.t),a.gv,b.gv,Math.round(a.st),Math.round(b.st)]}}}
const minOp=Math.min(...after.map(x=>x.op));const gvs=[...new Set(after.map(x=>x.gv))];
// per scroll px step: page moved how much in the same frame as the max jump
let maxStep=0;for(let i=1;i<after.length;i++)maxStep=Math.max(maxStep,Math.abs(after[i].st-after[i-1].st));
const s=parseFloat(app.style.getPropertyValue('--s'))||1;
window.__res=JSON.stringify({land:Math.round(lt),frames:after.length,missingFrames:missing,minOpacity:+minOp.toFixed(3),maxHeadJumpPx:+maxJump.toFixed(2),maxJumpAt:at,maxPageStepPx:+(maxStep*s).toFixed(2),guides:gvs,demoFlag:after.every(x=>x.demo)});
}catch(e){window.__res='ERR '+e.stack}})();1
