// frame recorder for the room wheel: scrollTop, demo dot activity, card-on-line transform
window.__rec=[];window.__recOn=true;(()=>{const c=document.querySelector('.pvc');const sc=c.querySelector('.ikc-rooms');const t0=performance.now();
const f=()=>{if(!window.__recOn)return;const cards=[...c.querySelectorAll('.ikc-room')];const dot=c.querySelector('.pvp-dot');
window.__rec.push({t:Math.round(performance.now()-t0),st:+sc.scrollTop.toFixed(1),free:!!sc.dataset.free,dot:dot?dot.getAnimations().length:0,ty:cards.map(e=>{const m=/translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(e.style.transform);return m?+m[2]:null}).slice(2,5)});requestAnimationFrame(f)};requestAnimationFrame(f)})();1
