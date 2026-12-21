// in-page timed sequence on the room wheel (synthetic wheel = same listeners; the room wheel prevents native scroll anyway)
window.__res=null;(async()=>{const t0g=performance.now();const sleep=ms=>new Promise(r=>setTimeout(r,ms));const c=document.querySelector('.pvc');const sc=c.querySelector('.ikc-rooms');const dot=c.querySelector('.pvp-dot');
const lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push([Math.round(e.startTime-t0g),Math.round(e.duration)]))).observe({type:"longtask"})}catch(e){};const rec=[];let on=true;const t0=performance.now();const y0=scrollY;
const f=()=>{if(!on)return;rec.push([Math.round(performance.now()-t0),+sc.scrollTop.toFixed(1),dot.getAnimations().length]);requestAnimationFrame(f)};requestAnimationFrame(f);
const marks=[];const W=(dy,n=1,gap=0)=>(async()=>{for(let i=0;i<n;i++){marks.push([Math.round(performance.now()-t0),dy]);sc.dispatchEvent(new WheelEvent('wheel',{deltaY:dy,bubbles:true,cancelable:true}));window.dispatchEvent(new WheelEvent('wheel',{deltaY:0,bubbles:true}));if(gap)await sleep(gap)}})();
await sleep(600);          // demo running
await W(100);              // A: 1 notch during the demo
await sleep(250); await W(100); // B: 2nd notch mid-move (same gesture? 250>160 → new)
await sleep(900); await W(-100,2,40); // C: reverse, 2 fast notches
await sleep(700); for(let i=0;i<10;i++){await W(12)} // D: trackpad-like small deltas
await sleep(4200);         // idle → resume
on=false;
let maxJ=0,jumps=[];for(let i=1;i<rec.length;i++){const d=Math.abs(rec[i][1]-rec[i-1][1]);if(d>maxJ)maxJ=d;if(d>14)jumps.push(rec[i][0]+':'+rec[i-1][1]+'→'+rec[i][1])}
window.__res=JSON.stringify({lt,pageDy:scrollY-y0,maxFrameJump:maxJ,jumps,marks,rec:rec.filter((x,i,a)=>i===0||x[1]!==a[i-1][1]||x[2]!==a[i-1][2]).filter((x,i)=>i%3===0).map(x=>x.join(','))});
})();1
