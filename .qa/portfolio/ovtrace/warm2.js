// warm2.js — QA experiment: 8×8 fixed box with copies of the Overview paints that compile GPU pipelines on first use
window.__res=null;(async()=>{const raf=()=>new Promise(r=>requestAnimationFrame(r));
const L=document.querySelector('.ovp__light'),P=document.querySelector('.ovp__p1');
const box=document.createElement('div');box.setAttribute('aria-hidden','true');box.style.cssText='position:fixed;left:0;bottom:0;width:8px;height:8px;overflow:hidden;pointer-events:none;z-index:2147483647;opacity:0.01';
const a=document.createElement('div');a.style.cssText='width:8px;height:5px;background-image:'+getComputedStyle(L).backgroundImage;box.appendChild(a);
const mk=(m)=>{const p=P.cloneNode(true);p.style.cssText='margin:0;width:8px;height:8px;overflow:hidden;opacity:1;-webkit-mask-image:'+m+';mask-image:'+m;box.appendChild(p)};
mk('radial-gradient(circle at 4px 4px, #000 2px, transparent 6px)');mk('radial-gradient(circle at 0px 0px, #000 0px, transparent 6px)');
document.body.appendChild(box);for(let i=0;i<4;i++)await raf();await new Promise(r=>setTimeout(r,600));box.remove();window.__res='warm2 done'})();1
