// Reduced Motion: no push layer, guide end state per step, no running demo animation, lines drawn, page fixed
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvq');const svg=c.querySelector('svg.pvp-lines');const app=c.querySelector('.ikq');const rail=c.querySelector('.pvp-railtrack');
const N=+getComputedStyle(rail).getPropertyValue('--n');const out={reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,push:getComputedStyle(app).getPropertyValue('--push').trim(),pushed:app.hasAttribute('data-pushed'),fromLayer:!!app.querySelector('.ikq-from'),bnb:!!app.querySelector('.ika-bottom'),steps:[]};
for(let k=0;k<N;k++){const top=Math.ceil(scrollY+rail.getBoundingClientRect().top);const L=(rail.offsetHeight-innerHeight)/N;scrollTo(0,Math.ceil(top+k*L)+2);await sleep(1600);
 const dev=c.querySelector('.pvp-dev');const anims=dev.getAnimations({subtree:true}).filter(a=>a.playState==='running').length;
 const sr=c.querySelector('.ika-screen').getBoundingClientRect();out.steps.push({k:k+1,pageTop:Math.round(app.querySelector('.ikq-scroll').scrollTop),dots:[...svg.querySelectorAll('circle')].map(ci=>Math.round((+ci.getAttribute('cy')-sr.top)/(sr.width/390))),g:app.dataset.g||'',runningAnims:anims,focus:!!app.querySelector('.ikq-row[data-focus]')})}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
