window.__w=async(n,dy,gap=30)=>{let p=0;for(let k=0;k<n;k++){const el=document.elementFromPoint(innerWidth/2,innerHeight/2);const e=new WheelEvent("wheel",{deltaY:typeof dy==="function"?dy(k):dy,bubbles:true,cancelable:true});el.dispatchEvent(e);if(e.defaultPrevented)p++;else scrollBy(0,e.deltaY);await new Promise(r=>setTimeout(r,gap))}return p};
window.__sl=m=>new Promise(r=>setTimeout(r,m));
window.__E=()=>document.querySelector(".usapr2");
window.__G=()=>[...document.querySelectorAll("[data-usr] [data-group]")];
window.__S=()=>JSON.parse(__E().getAttribute("data-stage-y"));
window.__A=()=>__G().findIndex(n=>n.hasAttribute("data-active"));
window.__mon={zero:0,multi:0,frames:0,on:true};
(function loop(){const n=__G().filter(x=>x.hasAttribute("data-active")).length;__mon.frames++;if(n===0)__mon.zero++;if(n>1)__mon.multi++;requestAnimationFrame(loop)})();
/* timeline of one drive: per-frame scrollY + opacities until 1600ms */
window.__tl=async(fire)=>{const t0=performance.now();const s=[];let go=true;(function f(){if(!go)return;const g=__G();s.push([Math.round(performance.now()-t0),Math.round(scrollY),+(+getComputedStyle(g[0]).opacity).toFixed(2),+(+getComputedStyle(g[1]).opacity).toFixed(2)]);requestAnimationFrame(f)})();await fire();await __sl(1700);go=false;
 const run=JSON.parse(__E().getAttribute("data-auto-run")||"{}"),done=JSON.parse(__E().getAttribute("data-auto-done")||"{}"),sw=JSON.parse(__E().getAttribute("data-qa-switch")||"{}");
 const first=s.find(x=>x[1]!==s[0][1]);const settle=s.find(x=>(x[2]===1||x[2]===0.3)&&(x[3]===1||x[3]===0.3)&&x[2]!==s[0][2]);
 const dim=s.filter(x=>x[2]<1&&x[3]<1).length;
 return {dur:run.dur,doneMs:done.ms,switchMs:sw.ms,switchProg:sw.prog,firstMoveMs:first&&first[0],opacityDoneMs:settle&&settle[0],framesBothBelow1:dim,y:Math.round(scrollY),active:__A()}};
1
