window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rail=document.querySelector('.pvp-railtrack');const top=rail.getBoundingClientRect().top+scrollY;const span=rail.offsetHeight-innerHeight;
const svg=document.querySelector('svg.pvp-lines');
const read=()=>[...svg.querySelectorAll('g')].map(g=>({d:g.querySelector('path').getAttribute('d'),c:g.querySelector('circle')?[+g.querySelector('circle').getAttribute('cx'),+g.querySelector('circle').getAttribute('cy')]:null,o:+g.getAttribute('opacity')}));
const out=[];
for(let b=0;b<6;b++){
  const y0=top+span*(b+.35)/6; scrollTo(0,y0); const tStart=performance.now();
  // wait for draw to finish
  await sleep(1500);
  const base=read();
  let maxD=0, frames=0, diffs=0;
  // 4s of demo + small page scrolls within the step
  for(let k=0;k<80;k++){ if(k%10===5) scrollTo(0,y0+(k%20===5?40:-20)); await sleep(50); const cur=read(); frames++;
    cur.forEach((l,i)=>{const bl=base[i]; if(!bl||!l.c||!bl.c) return; const d=Math.hypot(l.c[0]-bl.c[0],l.c[1]-bl.c[1]); if(l.d!==bl.d) diffs++; maxD=Math.max(maxD,d);}); }
  // target check
  const dots=base.map(l=>l.c);
  const ids=[...document.querySelectorAll('.pvp-group[data-on] .pv-note')].map(n=>n.dataset.id);
  out.push({b,ids:ids.join('+'),lines:base.length,dots:dots.map(c=>c&&c.map(Math.round).join(',')).join(' '),maxDotMovePx:+maxD.toFixed(2),pathChanges:diffs});
}
window.__res=JSON.stringify(out);
}catch(e){window.__res='ERR '+e.stack}})();1
