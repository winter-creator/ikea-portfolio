# A+ / A++ group focus: landing, switch points, reverse, gaps, hold distances, sticky / reachability. args: W H opt
W=$1; H=$2; O=$3
ab(){ agent-browser --session usF "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light >/dev/null
ab open "http://localhost:3000/proto/user-survey/refinement?opt=$O&at=us" >/dev/null; ab wait 2800 >/dev/null
ab eval '(async()=>{const s=document.querySelector("[data-usr]");const g=[...s.querySelectorAll("[data-group]")];const sleep=m=>new Promise(r=>setTimeout(r,m));const act=()=>g.findIndex(n=>n.hasAttribute("data-active"));const op=()=>g.map(n=>+getComputedStyle(n).opacity);
await sleep(500);const land={active:act(),op:op()};const top=Math.round(s.getBoundingClientRect().top+scrollY);const H=Math.round(s.getBoundingClientRect().height);const end=top+H-innerHeight;
let sw=[],back=[],zero=0,multi=0,prev=act(),box=s.querySelector(".usap-box"),minBoxBottom=1e9,lastVisibleMin=1e9;const last=g[1].querySelector(".us-h__rows li:last-child");
for(let y=top;y<=end;y+=4){scrollTo(0,y);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const a=act();const n=g.filter(x=>x.hasAttribute("data-active")).length;if(n===0)zero++;if(n>1)multi++;if(a!==prev){sw.push(a+"@"+(y-top));prev=a}if(box)minBoxBottom=Math.min(minBoxBottom,box.getBoundingClientRect().bottom);lastVisibleMin=Math.min(lastVisibleMin,last.getBoundingClientRect().bottom)}
const endState={active:act(),op:op()};
for(let y=end;y>=top;y-=4){scrollTo(0,y);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const a=act();if(a!==prev){back.push(a+"@"+(y-top));prev=a}}
const qa=JSON.parse(s.querySelector("[data-focus]")?.getAttribute("data-qa-focus")||"{}");
const sw1=sw[0]?+sw[0].split("@")[1]:null;
return JSON.stringify({W:innerWidth,opt:"'$O'",secH:H,secVh:+(H/innerHeight).toFixed(2),land,switchDown:sw,switchUp:back,hold01:sw1,hold02:sw1!=null?end-top-sw1:null,zeroActiveFrames:zero,multiActive:multi,endState,lastRowReachable:lastVisibleMin<=innerHeight,boxBottomMin:box?Math.round(minBoxBottom):"-",ox:document.documentElement.scrollWidth>innerWidth,qa})})()'
