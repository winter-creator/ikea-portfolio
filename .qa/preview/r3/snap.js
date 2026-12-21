window.__snap=null;(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvc');const t=c.querySelector('.pvp-railtrack');const L=(t.offsetHeight-innerHeight)/3;
scrollTo(0,Math.ceil(scrollY+t.getBoundingClientRect().top)+2);
const t0=performance.now();while(!c.querySelector('.ikc-pill[data-open]')&&performance.now()-t0<8000)await sleep(30);
await sleep(700);const w=c.querySelector('.ikc-wheel');const r=w.getBoundingClientRect();
window.__snap={x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height*0.45),y0:scrollY,open:!!c.querySelector('.ikc-pill[data-open]')};
const log=[];window.__log=log;let last=w.scrollTop;const f=()=>{const v=w.scrollTop;log.push({t:Math.round(performance.now()),d:+(v-last).toFixed(1),open:!!c.querySelector('.ikc-pill[data-open]')});last=v;if(log.length<400)requestAnimationFrame(f)};requestAnimationFrame(f);
})();1
