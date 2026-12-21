window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const raf=()=>new Promise(r=>requestAnimationFrame(r));
const tr=document.querySelector('.isf-track');const us=document.querySelector('[data-usr]');
const T=()=>Math.ceil(scrollY+tr.getBoundingClientRect().top);const L=()=>(tr.offsetHeight-innerHeight)/4;
const st=()=>+tr.dataset.stage;
const wheel=dy=>{const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy)};
const mouse=async(n=1,dy=100)=>{for(let i=0;i<n;i++){wheel(dy);await sleep(50)}};
const pad=async(sign=1,ms=1800)=>{const t0=performance.now();let i=0;while(performance.now()-t0<ms){const d=Math.max(1,Math.round(45*Math.exp(-i/30)));wheel(sign*d);i++;await sleep(16)}};
const cover=()=>{const h=tr.querySelector('[data-pos=hero] img');if(!h)return 0;const b=h.getBoundingClientRect();const cx=b.x+b.width*.3,cy=b.y+b.height*.3,cw=b.width*.4,ch=b.height*.4;let w=0;for(const q of tr.querySelectorAll('.isf-scene[data-on] .isf-q')){const o=+getComputedStyle(q).opacity;if(o<.01)continue;const r=q.getBoundingClientRect();const ix=Math.max(0,Math.min(r.right,cx+cw)-Math.max(r.left,cx)),iy=Math.max(0,Math.min(r.bottom,cy+ch)-Math.max(r.top,cy));w=Math.max(w,ix*iy/(cw*ch)*100*o)}return +w.toFixed(1)};
const watch=async(ms)=>{const t0=performance.now();let flip=null,s0=st(),w=0,maxStage=s0,minY=scrollY,maxY=scrollY;while(performance.now()-t0<ms){await raf();if(flip==null&&st()!==s0)flip=Math.round(performance.now()-t0);w=Math.max(w,cover());maxStage=Math.max(maxStage,st());minY=Math.min(minY,scrollY);maxY=Math.max(maxY,scrollY)}return{flip,w,maxStage,minY:Math.round(minY),maxY:Math.round(maxY)}};
const vis=()=>{const sc=tr.querySelector('.isf-scene[data-on]');if(!sc)return 'none';const o=e=>(+getComputedStyle(e).opacity).toFixed(2);return 'icon'+o(tr.querySelector('[data-pos=hero]'))+' txt'+o(sc.querySelector('.isf-txt'))+' q'+[...sc.querySelectorAll('.isf-q')].map(o).join('/')};
const done=()=>JSON.parse(tr.getAttribute('data-auto-done')||'{}');
const out=[];const rel=()=>Math.round(scrollY-T());const fwd=()=>Math.ceil(L())+2;
const log=(k,x)=>out.push(k+': '+JSON.stringify(x));
// A. User Survey end → Insight with a trackpad gesture (inertia 2.4s)
scrollTo(0,us.getBoundingClientRect().bottom+scrollY-innerHeight);await sleep(1500);
const pA=pad(1,2400);const wA=await watch(2600);await pA;log('A US→Insight pad',{rel:rel(),stage:st(),...wA});
await sleep(500);
// B. new mouse gesture in Stage 01 → Stage 02
const tB=performance.now();const pB=mouse(1);let visAt=null;const wBp=watch(1250).then(r=>{visAt=vis();return r});await pB;const wB=await wBp;
log('B mouse 01→02',{rel:rel(),fwd:fwd(),stage:st(),...wB,driveMs:done().ms,at1250:visAt});
await sleep(1600);log('B settled',{vis:vis()});
// C. reverse: new upward trackpad gesture with inertia
await sleep(400);const pC=pad(-1,2200);const wC=await watch(2600);await pC;log('C pad 02→01 reverse',{rel:rel(),stage:st(),...wC,driveMs:done().ms});
await sleep(1200);
// D. forward trackpad with long inertia: must stop at Stage 02
const pD=pad(1,2800);const wD=await watch(3000);await pD;log('D pad 01→02 long inertia',{rel:rel(),fwd:fwd(),stage:st(),...wD});
await sleep(1500);
// E. Stage 02 → 03 unchanged (native): new mouse gestures scroll natively
const y0=scrollY;for(let i=0;i<6;i++){await mouse(1);await sleep(250)}await sleep(1800);log('E 02→03 native',{moved:Math.round(scrollY-y0),stage:st(),runState:tr.dataset.autoState});
// back to stage 02 start by scroll, then reverse via keyboard? use mouse up
scrollTo(0,T()+fwd());await sleep(1800);
// F. duplicate: forward drive then repeated new gestures during it
const back=async()=>{scrollTo(0,T());await sleep(1800)};await back();
await mouse(1);await sleep(300);await mouse(1);await sleep(300);await mouse(3);const wF=await watch(1400);log('F duplicates during drive',{rel:rel(),fwd:fwd(),stage:st(),...wF});
// G. quick direction change during forward drive
await back();await mouse(1);await sleep(400);await mouse(1,-100);const wG=await watch(1200);log('G reverse during fwd drive (cancel)',{rel:rel(),stage:st(),state:tr.dataset.autoState,...wG});
// H. ping-pong: forward then new upward gesture 200ms after the drive ends
await back();await mouse(1);await sleep(1400);await mouse(1,-100);const wH=await watch(1500);log('H fwd then quick reverse',{rel:rel(),stage:st(),...wH,vis:vis()});
// I. keyboard
await sleep(800);const kd=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k,cancelable:true,bubbles:true}));kd('ArrowDown');await sleep(1500);const kI1=[rel(),st()];kd('ArrowUp');await sleep(1500);log('I keys down/up',{afterDown:kI1,afterUp:[rel(),st()]});
// J. Stage 01 → User Survey upward is native
await sleep(300);const yJ=scrollY;await mouse(1,-100);await sleep(600);log('J 01 up native',{moved:Math.round(scrollY-yJ)});
window.__res=out.join("\n")}catch(e){window.__res="ERR "+e.stack}})();1
