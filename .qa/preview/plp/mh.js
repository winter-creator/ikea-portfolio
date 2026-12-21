window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvp:not(.pvc):not(.pvl)');const n=+getComputedStyle(c.querySelector('.pvp-railtrack')).getPropertyValue('--n');
scrollTo(0,Math.ceil(scrollY+c.getBoundingClientRect().top)-200);await sleep(800);scrollTo(0,Math.ceil(scrollY+c.getBoundingClientRect().top));await sleep(1500);
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const out=[];for(let k=0;k<n;k++){const t0=performance.now();let land=null;const h=e=>{if(land==null)land=Math.round(performance.now()-t0)};c.addEventListener('pvp:land',h);const ts=performance.now();wheel(100);await sleep(80);const startLag=c.dataset.autoState==='running'?JSON.parse(c.getAttribute('data-auto-run')).t0-ts:null;await sleep(2600);c.removeEventListener('pvp:land',h);const d=JSON.parse(c.getAttribute('data-auto-done')||'{}');out.push({k:k+1,driveMs:d.ms,startLagMs:startLag&&Math.round(startLag),land})}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
