(()=>{const sec=document.querySelector("[data-insr]");const vh=innerHeight;
const eff=n=>{let o=1;for(let c=n;c&&c!==document.body;c=c.parentElement){const s=getComputedStyle(c);o*=+s.opacity;if(s.visibility==="hidden"||s.display==="none")return 0}return o};
const vis=n=>{const r=n.getBoundingClientRect();return (r.bottom>0&&r.top<vh&&r.width>0)?eff(n):0};
const T=[...sec.querySelectorAll(".inx-toast,.inh-quote")].filter(n=>vis(n)>0.5).map(n=>(n.querySelector("figcaption")?.textContent||n.className).slice(0,2));
const titles=[...sec.querySelectorAll(".inx-title,.inh-title,.inj-title,.ini-card__t")].map(n=>({t:n.textContent,o:+vis(n).toFixed(2)})).filter(x=>x.o>0.05);
const probs=[...sec.querySelectorAll(".inx-prob,.inh-prob,.ini-card__d")].filter(n=>vis(n)>0.5).length;
// visible characters (text nodes) at full-ish opacity
let chars=0;const w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT);for(let t;(t=w.nextNode());){const p=t.parentElement;if(p&&vis(p)>0.5)chars+=t.textContent.trim().length}
return JSON.stringify({toasts:T,solutions:titles.map(x=>x.t.slice(0,4)+"@"+x.o),probs,chars})})()
