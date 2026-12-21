// probe2.js — rAF callers per second, parked at Payment 22 and at Main 05 (stack top outside the patch)
window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const at=async(sel,k)=>{const s=document.querySelector(sel);const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+k*L)+2);await sleep(3500)};
const count=async()=>{const raf0=window.requestAnimationFrame;const m={};window.requestAnimationFrame=function(f){let st=(new Error().stack||'').split('\n').slice(2,4).map(l=>l.replace(/https?:\/\/[^)]*\/_next\/static\/chunks\//,'').replace(/\?[^:)]*/,'').trim().slice(0,90)).join(' < ');window.__fm=window.__fm||new WeakMap();window.__fi=window.__fi||0;let id=window.__fm.get(f);if(!id){id=++window.__fi;window.__fm.set(f,id)}st+=" #"+id;m[st]=(m[st]||0)+1;return raf0.call(window,f)};await sleep(1000);window.requestAnimationFrame=raf0;return m};
const out={};await at('.pvq',3);out.pay=await count();await at('section.pva:not(.pvc):not(.pvl):not(.pvd):not(.pvq)',4);out.main=await count();
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
