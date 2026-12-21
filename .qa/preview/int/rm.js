// rm.js — integrated page under Reduced Motion (or narrow): which parts render, notes count, running animations, static fallback
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const secs=[...document.querySelectorAll('section.pva')];const out={reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,w:innerWidth,parts:secs.map(s=>s.className.split(' ').filter(c=>/^pv[cldq]$|^pva$/.test(c)).pop()),notes:document.querySelectorAll('.pv-note').length,panel:!!document.querySelector('.usr-panel,.pvx-gap')};
const H=document.documentElement.scrollHeight;const run=[];for(let y=0;y<H;y+=Math.round(innerHeight*0.9)){scrollTo(0,y);await sleep(400);run.push(document.getAnimations().filter(a=>a.playState==='running'&&!(a instanceof CSSTransition)).length)}
out.maxRunningAnims=Math.max(...run);out.height=H;out.overflowX=document.documentElement.scrollWidth>innerWidth;window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
