window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const raf=()=>new Promise(r=>requestAnimationFrame(r));
const tr=document.querySelector('.isf-track');const us=document.querySelector('[data-usr]');
const T=()=>Math.ceil(scrollY+tr.getBoundingClientRect().top);const L=()=>(tr.offsetHeight-innerHeight)/4;const at=k=>k===0?0:Math.ceil(T()+k*L())+2-T();
const st=()=>+tr.dataset.stage;const rel=()=>Math.round(scrollY-T());
const wheel=dy=>{const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy)};
const mouse=async(n=1,dy=100)=>{for(let i=0;i<n;i++){wheel(dy);await sleep(50)}};
const pad=async(sign=1,ms=1800)=>{const t0=performance.now();let i=0;while(performance.now()-t0<ms){wheel(sign*Math.max(1,Math.round(45*Math.exp(-i/30))));i++;await sleep(16)}};
const cover=()=>{const h=tr.querySelector('[data-pos=hero] img');if(!h)return 0;const b=h.getBoundingClientRect();const cx=b.x+b.width*.3,cy=b.y+b.height*.3,cw=b.width*.4,ch=b.height*.4;let w=0;for(const q of tr.querySelectorAll('.isf-q')){const o=+getComputedStyle(q).opacity;if(o<.01)continue;const r=q.getBoundingClientRect();const ix=Math.max(0,Math.min(r.right,cx+cw)-Math.max(r.left,cx)),iy=Math.max(0,Math.min(r.bottom,cy+ch)-Math.max(r.top,cy));w=Math.max(w,ix*iy/(cw*ch)*100*o)}return +w.toFixed(1)};
const watch=async(ms)=>{const t0=performance.now();let flip=null,s0=st(),w=0,mn=s0,mx=s0,q={};while(performance.now()-t0<ms){await raf();const t=Math.round(performance.now()-t0);if(flip==null&&st()!==s0)flip=t;w=Math.max(w,cover());mn=Math.min(mn,st());mx=Math.max(mx,st());const sc=tr.querySelector('.isf-scene[data-on]');if(sc)for(const e of sc.querySelectorAll('.isf-q')){const p=e.querySelector('.isf-q__av').textContent;const o=+getComputedStyle(e).opacity;const m=new DOMMatrix(getComputedStyle(e).transform);if(q[p]==null&&o>=.999&&Math.abs(m.f)<.05)q[p]=t}}return{flip,w,mn,mx,q}};
const done=()=>JSON.parse(tr.getAttribute('data-auto-done')||'{}');
const out=[];const log=(k,x)=>out.push(k+' '+JSON.stringify(x));
const step=async(name,fn,ms=2000)=>{const p=fn();const w=await watch(ms);await p;const d=done();log(name,{stage:st(),rel:rel(),exp:at(st()),drive:d.ms,flip:w.flip,w:w.w,range:[w.mn,w.mx],q:w.q})};
// arrival
scrollTo(0,us.getBoundingClientRect().bottom+scrollY-innerHeight);await sleep(1500);
await step('A US→Insight pad2.4s',()=>pad(1,2400),2700);await sleep(400);
for(const k of [1,2,3]){await step('B mouse →'+(k+1),()=>mouse(1),1800);await sleep(300)}
await step('G 04 down native(mouse)',()=>mouse(1),900);await sleep(400);
scrollTo(0,T()+at(3));await sleep(1500);
for(const k of [2,1,0]){await step('C pad rev →'+(k+1),()=>pad(-1,2600),2900);await sleep(250)}
await step('G 01 up native(mouse)',()=>mouse(1,-100),700);scrollTo(0,T());await sleep(1500);
await step('D pad fwd long 3s',()=>pad(1,3000),3200);await sleep(250);
await step('D pad fwd long 3s',()=>pad(1,3000),3200);await sleep(250);
await step('D pad fwd long 3s',()=>pad(1,3000),3200);await sleep(250);
// consecutive mouse gestures every 300ms (repeat input)
scrollTo(0,T());await sleep(1500);
await step('E 5 mouse gestures @300ms',async()=>{for(let i=0;i<5;i++){await mouse(1);await sleep(300)}},2600);
await sleep(1500);
// quick direction change mid drive
scrollTo(0,T()+at(1));await sleep(1500);
await step('F down then up @400ms',async()=>{await mouse(1);await sleep(400);await mouse(1,-100)},1600);
await sleep(1500);scrollTo(0,T()+at(2));await sleep(1500);
await step('F2 down, then new up after drive',async()=>{await mouse(1);await sleep(1350);await mouse(1,-100)},2800);
// keyboard
await sleep(800);const kd=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k,cancelable:true,bubbles:true}));
kd('ArrowDown');await sleep(1400);const k1=[st(),rel()];kd('ArrowUp');await sleep(1400);log('H keys',{down:k1,up:[st(),rel()]});
window.__res=out.join('\n')}catch(e){window.__res='ERR '+e.stack}})();1
