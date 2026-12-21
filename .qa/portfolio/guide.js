// guide.js — on /proto/portfolio: for PLP 13, PDP 16, Payment 21 (guide steps): data-g while the demo runs →
// cleared at the first direct input (pv:user + a real wheel on the app scroller) → restored after the 3 s resume.
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out={};
const go=async(sel,k)=>{const s=document.querySelector(sel);const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+k*L)+2);await sleep(3800);return s};
const appOf=s=>[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));
for(const [lab,sel,k] of [['plp13','.pvl',1],['pdp16','.pvd',1],['pay21','.pvq',1]]){const s=await go(sel,k);const a=appOf(s);
 const g0=a.getAttribute('data-g');a.dispatchEvent(new CustomEvent('pv:user',{bubbles:true}));a.dispatchEvent(new CustomEvent('ikc:user',{bubbles:true}));await sleep(120);
 const g1=a.getAttribute('data-g');const op=[...a.querySelectorAll('*')].filter(e=>!e.closest('[inert]')).slice(0,400).map(e=>+getComputedStyle(e).opacity).filter(o=>o<0.99).length;
 let back=null,t=0;for(;t<7000;t+=100){await sleep(100);if(a.getAttribute('data-g')){back=a.getAttribute('data-g');break}}
 out[lab]={during:g0,afterInput:g1,dimmedAfter400ms:null,restored:back,restoreMs:back?t+120:null};
 await sleep(200)}
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
