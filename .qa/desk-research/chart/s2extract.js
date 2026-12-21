(()=>{const R=window.__R,t0=window.__t0();const s2=document.querySelector("[data-drr] .dsk__s2");const rows=[...s2.querySelectorAll(".dsk-vs__row")];
const first=p=>{const x=R.find(p);return x?x.t:null};const arr=first(x=>x.st!=="running");
return JSON.stringify({frames:R.length,last:R[R.length-1].t,arrival:arr,headStart:first(x=>x.h[0]>0),headDone:first(x=>x.h[0]>=0.999),focus:Math.round(+s2.dataset.focus-t0),headIn:Math.round(+s2.dataset.in-t0),
rows:rows.map((r,i)=>({in:Math.round(+r.dataset.in-t0),d:r.style.getPropertyValue("--d"),start:first(x=>x.r[i][0]>0),done:first(x=>x.r[i][0]>=0.999),hlStart:R[0].r[i][2]==null?null:first(x=>x.r[i][2]>0),hlDone:R[0].r[i][2]==null?null:first(x=>x.r[i][2]>=99.9)})),
atArrival:(()=>{const x=R.find(y=>y.t>=arr);return {t:x.t,head:x.h,rows:x.r}})(),
samples:[300,600,900].map(t=>{const x=R.find(y=>y.t>=t);return {t:x.t,top:x.top,head:x.h,rows:x.r}})})})()
