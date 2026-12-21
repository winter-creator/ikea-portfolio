// go.js SEL K — jump to stage K of the Preview part SEL on /proto/portfolio; returns the live device rect
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));const [sel,k]=window.__go;
const s=document.querySelector(sel);const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+k*L)+2);await sleep(1500);
const a=[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));const r=a.getBoundingClientRect();
window.__res=JSON.stringify({x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)})}catch(e){window.__res='ERR '+e.stack}})();1
