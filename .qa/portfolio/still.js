// still.js — Preview on the portfolio page under the current media: parts, flat flags, notes, running animations in
// Preview, lines/dots visible, drive hooks attached (data-auto-state on Preview tracks), horizontal overflow.
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));const pv=document.querySelector('.pv-final');
const y0=pv.getBoundingClientRect().top+scrollY;const H=pv.offsetHeight;const run=[];let lines=0,dots=0;
for(let y=y0;y<y0+H;y+=Math.round(innerHeight*0.8)){scrollTo(0,y);await sleep(450);run.push(document.getAnimations().filter(a=>a.playState==='running'&&!(a instanceof CSSTransition)&&pv.contains(a.effect&&a.effect.target)).length);
 lines=Math.max(lines,[...pv.querySelectorAll('svg.pvp-lines g')].filter(g=>g.getBoundingClientRect().width>0).length);dots=Math.max(dots,[...pv.querySelectorAll('.pvp-dot')].filter(d=>getComputedStyle(d).opacity!=='0'&&d.offsetParent).length)}
const gs=[...pv.querySelectorAll('.ika')].filter(a=>a.getAttribute('data-g')).length;
window.__res=JSON.stringify({w:innerWidth,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,parts:[...pv.querySelectorAll(':scope > section')].map(s=>s.className.split(' ').slice(0,3).join('.')+(s.hasAttribute('data-flat')?'[flat]':'')),notes:pv.querySelectorAll('.pv-note').length,maxRunningAnims:Math.max(...run),visibleLines:lines,visibleDots:dots,guides:gs,stageHooks:[...pv.querySelectorAll('[data-auto-state]')].length,overflowX:document.documentElement.scrollWidth>innerWidth})}catch(e){window.__res='ERR '+e.stack}})();1
