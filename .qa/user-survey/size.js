(()=>{const s=document.querySelector("[data-usr]");const r=n=>n.getBoundingClientRect();const f=n=>parseFloat(getComputedStyle(n).fontSize);
const v=[...s.querySelectorAll(".us-v")].slice(0,2).map(x=>({w:Math.round(r(x).width),plotH:Math.round(r(x.querySelector(".us-v__bars")).height),barW:Math.round(r(x.querySelector(".us-v__bar")).width),label:f(x.querySelector(".us-v__labels li")),q:f(x.querySelector(".us-q__t"))}));
const h=[...s.querySelectorAll(".us-h")].slice(0,2).map(x=>({w:Math.round(r(x).width),barH:Math.round(r(x.querySelector(".us-h__bar")).height),bar35:Math.round(r(x.querySelector(".us-h__bar")).width),label:f(x.querySelector(".us-h__l"))}));
return JSON.stringify({W:innerWidth,secH:Math.round(r(s).height),v,h})})()
