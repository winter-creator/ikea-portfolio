window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvd');const svg=c.querySelector('svg.pvp-lines');const plp=document.querySelector('.pvl');
const ct=plp.querySelector('.pvp-railtrack');const L=(ct.offsetHeight-innerHeight)/3;scrollTo(0,Math.ceil(scrollY+ct.getBoundingClientRect().top+2*L)+2);await sleep(2600);
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
await wheel(100);await sleep(2400);await wheel(100);await sleep(2600);
const app=c.querySelector('.ikd');const sc=app.querySelector('.ikd-scroll');const st=()=>({demo:app.hasAttribute('data-demo'),g:app.dataset.g||'',line:!!svg.querySelector('g circle'),top:Math.round(sc.scrollTop),winY:Math.round(scrollY)});
const r={beforeHand:st()};
// the visitor's own wheel on the page inside the device (native scroll)
for(let i=0;i<8;i++){sc.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}));sc.scrollTop+=100;await sleep(30)}
await sleep(300);r.afterUserScroll=st();await sleep(3400);r.resumeStart=st();await sleep(2500);r.resumed=st();
window.__res=JSON.stringify(r)}catch(e){window.__res='ERR '+e.stack}})();1
