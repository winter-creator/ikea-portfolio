window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvd');const svg=c.querySelector('svg.pvp-lines');const app=c.querySelector('.ikd');const rail=c.querySelector('.pvp-railtrack');
const N=+getComputedStyle(rail).getPropertyValue('--n');const out={reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,push:getComputedStyle(app).getPropertyValue('--push').trim(),pushed:app.hasAttribute('data-pushed'),fromLayer:!!app.querySelector('.ikd-from'),quote:c.querySelector('.pv-heading').textContent,steps:[]};
for(let k=0;k<N;k++){const top=Math.ceil(scrollY+rail.getBoundingClientRect().top);const L=(rail.offsetHeight-innerHeight)/N;scrollTo(0,Math.ceil(top+k*L)+2);await sleep(1600);
 const dev=c.querySelector('.pvp-dev');const anims=dev.getAnimations({subtree:true}).filter(a=>a.playState==='running').length;
 const ci=svg.querySelector("circle");const sr=c.querySelector(".ika-screen").getBoundingClientRect();out.steps.push({k:k+1,dotY:ci?Math.round((+ci.getAttribute("cy")-sr.top)/(sr.width/390)):null,g:app.dataset.g||'',line:!!svg.querySelector('path'),dot:!!svg.querySelector('circle'),runningAnims:anims,pageTop:Math.round(app.querySelector('.ikd-scroll').scrollTop),demo:app.hasAttribute('data-demo')})}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
