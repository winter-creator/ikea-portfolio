window.__snap=null;(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvc');const t=c.querySelector('.pvp-railtrack');
scrollTo(0,Math.ceil(scrollY+t.getBoundingClientRect().top)+2);await sleep(2500);
const w=c.querySelector('.ikc-wheel');const LINE=287;let best=null,bd=1e9;w.querySelectorAll('.ikc-pill').forEach(el=>{const d=Math.abs(el.offsetTop+el.offsetHeight/2-w.scrollTop-LINE);if(d<bd){bd=d;best=el}});
const r=c.querySelector('.ikc-slot--prod').getBoundingClientRect();
window.__snap={x:Math.round(r.left+r.width*0.62),y:Math.round(r.top+r.height/2),y0:scrollY,key:best.dataset.key,open:!!c.querySelector('.ikc-pill[data-open]')};})();1
