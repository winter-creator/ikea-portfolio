#!/usr/bin/env bash
# Count-up QA: Overview → Stage 01 one gesture; per-frame cells (--n), shown number, layout rects. args: W H COUNT
W=${1:-1920}; H=${2:-1080}; C=${3:-animated}
URL=${4:-"http://localhost:3000/proto/desk-research/refinement?opt=c3&chart=800&tm=arrival&count=$C&at=overview"}
S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "$URL" >/dev/null; ab wait 3000 >/dev/null
ab eval '(()=>{const q=s=>document.querySelector(s);const sec=q("[data-drr]");const u=q("[data-drr] .dsk-units");const num=q("[data-drr] .dsk-num");const live=q("[data-drr] .dsk-num__live")||num;
const els={units:u,pair:q("[data-drr] .dsk-pair"),key:q("[data-drr] .dsk-hero__key"),num,body:q("[data-drr] .dsk__lead .dsk-body")};
const rel=()=>{const top=u.getBoundingClientRect().top;const o={};for(const k in els){const r=els[k].getBoundingClientRect();o[k]=[+(r.left).toFixed(2),+(r.top-top).toFixed(2),+r.width.toFixed(2),+r.height.toFixed(2)]}const lr=live.getBoundingClientRect();o.liveRight=+lr.right.toFixed(2);return o};
const rec=[];let t0=0;const start=performance.now();
const f=()=>{const now=performance.now();const st=sec.dataset.autoState;if(st==="running"&&!t0)t0=now;const r=u.getBoundingClientRect();const vh=innerHeight;
const vis=Math.max(0,Math.min(1,(vh-r.top)/r.height));rec.push({t:t0?Math.round(now-t0):-1,st,vis:+vis.toFixed(3),n:+(getComputedStyle(u).getPropertyValue("--n")||0),txt:live.textContent,on:[...u.children].filter(c=>+getComputedStyle(c,"::after").opacity>=0.999||0).length,L:rel()});if(now-start<9000)requestAnimationFrame(f)};requestAnimationFrame(f);
window.__rec=rec;window.__stream=(ms,d0)=>new Promise(res=>{const s=performance.now();const id=setInterval(()=>{const t=performance.now()-s;if(t>ms){clearInterval(id);res();return}const d=Math.max(1,d0*Math.exp(-t/900));(document.elementFromPoint(innerWidth/2,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:d,bubbles:true,cancelable:true}))},30)});return 1})()' >/dev/null
ab eval 'window.__stream(3500,120).then(()=>new Promise(r=>setTimeout(r,2500))).then(()=>{const R=window.__rec.filter(x=>x.t>=0);const first=p=>{const x=R.find(p);return x?x:null};const T=x=>x?x.t:null;
const arr=T(first(x=>x.t>0&&x.st!=="running"));const v=x=>parseFloat(x.txt);
let maxDiff=0,bad=0;R.forEach(x=>{const d=Math.abs(v(x)-x.n);if(d>maxDiff)maxDiff=d;if(d>0.051)bad++});
const n1=first(x=>x.n>0),t1=first(x=>v(x)>0),n42=first(x=>x.n>=42),t42=first(x=>x.txt==="42.0%");
const L0=R[0].L;let shift=0;const keys=["units","pair","key","num","body"];R.forEach(x=>keys.forEach(k=>x.L[k].forEach((a,i)=>{const d=Math.abs(a-L0[k][i]);if(d>shift)shift=d})));
const lr=new Set(R.map(x=>x.L.liveRight));const pick=t=>{const x=R.find(y=>y.t>=t);return x?{t:x.t,n:x.n,txt:x.txt}:null};
return JSON.stringify({vis50:T(first(x=>x.vis>=.5)),cellStart:T(n1),numStart:T(t1),cell42:T(n42),num42:T(t42),arrival:arr,atArrival:pick(arr),mid:[pick(T(n1)+200),pick(T(n1)+400),pick(T(n1)+600)],maxAbsDiff:+maxDiff.toFixed(3),framesOff:bad,frames:R.length,layoutMaxShiftPx:+shift.toFixed(3),liveRightValues:[...lr],end:{n:R[R.length-1].n,txt:R[R.length-1].txt},L:L0})})'
