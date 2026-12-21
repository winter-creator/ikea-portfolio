window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvl');const svg=c.querySelector('svg.pvp-lines');const dev=c.querySelector('.pvp-dev');
const pg=c.querySelector('.ikp-scroll');const app=c.querySelector('.ikp');const s=parseFloat(app.style.getPropertyValue('--s'))||1;
const rail=c.querySelector('.pvp-railtrack');const L=(rail.offsetHeight-innerHeight)/3;const top=Math.ceil(scrollY+rail.getBoundingClientRect().top);
const go=async k=>{scrollTo(0,Math.ceil(top+k*L)+2);await sleep(2600)};
const scr=c.querySelector('.ika-screen').getBoundingClientRect();
const loc=r=>({top:+((r.top-scr.top)/s).toFixed(1),bottom:+((r.bottom-scr.top)/s).toFixed(1)});
const pill=()=>loc(c.querySelector('.ika-tabbar__pill').getBoundingClientRect());
const names=()=>[...c.querySelectorAll('.ikp-row2 .ikp-card__name')].map(n=>loc(n.getBoundingClientRect()));
const circ=()=>{const g=svg.querySelector('g');const ci=g?.querySelector('circle');return ci?{cx:+ci.getAttribute('cx'),cy:+ci.getAttribute('cy')}:null};
const slot=sel=>{const r=c.querySelector(sel).getBoundingClientRect();return {cy:+(r.top+r.height/2).toFixed(2)}};
const out={};
await go(1); // step 13 (guide rows)
out.range=pg.scrollHeight-pg.clientHeight;out.pill=pill();out.namesAtRest=names();
out.lineAtRest={c:circ(),slot:slot('.ikp-slot--info')};
const pageY0=scrollY;
// user wheel over the page area below the best-seller list (row 2) — dispatched at the element under the point
const r2=c.querySelector('.ikp-row2').getBoundingClientRect();
const tgt=document.elementFromPoint(r2.left+20,r2.top+10);
for(let i=0;i<6;i++){const e=new WheelEvent('wheel',{deltaY:40,bubbles:true,cancelable:true,clientX:r2.left+20,clientY:r2.top+10});tgt.dispatchEvent(e);if(!e.defaultPrevented)pg.scrollTop+=40;await sleep(16)}
await sleep(400);
out.afterWheel={pageDy:scrollY-pageY0,inner:pg.scrollTop,names:names(),guideRowsKept:app.dataset.g||null,line:{c:circ(),slot:slot('.ikp-slot--info')}};
const tBack=performance.now();let back=null;while(performance.now()-tBack<6000){await sleep(50);if(pg.scrollTop<0.5&&back==null)back=Math.round(performance.now()-tBack)}
out.resumeHomeAt=back;out.innerAfter=pg.scrollTop;
// wheel on the tab bar: consumed, page unmoved
const tb=c.querySelector('.ika-tabbar__pill');const e2=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true});tb.dispatchEvent(e2);out.tabbarWheelPrevented=e2.defaultPrevented;
window.__res=JSON.stringify(out);
}catch(e){window.__res='ERR '+e.stack}})();1
