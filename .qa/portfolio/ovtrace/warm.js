// warm.js — QA experiment: paint a 4×4 copy of one Overview paint (window.__warm = light|mask|none) in the viewport for 3 frames
window.__res=null;(async()=>{const m=window.__warm;const raf=()=>new Promise(r=>requestAnimationFrame(r));
if(m==='none'){window.__res='none';return}
const src=m==='light'?document.querySelector('.ovp__light'):document.querySelector('.ovp__p1');const cs=getComputedStyle(src);
const d=document.createElement('div');d.style.cssText='position:fixed;left:0;bottom:0;width:4px;height:4px;pointer-events:none;z-index:2147483647';
if(m==='light'){d.style.backgroundImage=cs.backgroundImage;}else{d.style.background='#333';d.style.maskImage='radial-gradient(circle at 2px 2px, #000 1px, transparent 2px)';}
document.body.appendChild(d);for(let i=0;i<4;i++)await raf();await new Promise(r=>setTimeout(r,400));d.remove();window.__res=m+' '+cs.backgroundImage.slice(0,60)})();1
