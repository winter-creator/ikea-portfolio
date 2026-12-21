// us.js — User Survey graphs on /proto/portfolio: per gesture, timeline of drives (section / stage) and each group's
// gfx state + first key bar --k; asserts play starts after the drive is done (arrival) and ends complete.
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const host=document.querySelector('[data-usr]');const el=host.querySelector('.usapr2');const gs=[...el.querySelectorAll('.usf-g')];
const wheel=async dy=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:dy,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,dy);await sleep(16)}};
const snap=()=>({hs:host.dataset.autoState,ss:el.getAttribute('data-auto-state'),g:gs.map(g=>g.getAttribute('data-gfx')+(g.hasAttribute('data-active')?'*':'')),k:gs.map(g=>{const l=g.querySelector('li[style*="--k"]');return l?+l.style.getPropertyValue('--k'):null}),v:gs.map(g=>[...g.querySelectorAll('.us-v__val,.us-h__v')].map(v=>v.textContent).join(' '))});
const out=[];
const step=async(label,dy)=>{const t0=performance.now();const tl=[];let last='';const mon=setInterval(()=>{const s=snap();const key=JSON.stringify([s.hs,s.ss,s.g]);if(key!==last){tl.push([Math.round(performance.now()-t0),s.hs,s.ss,s.g.join('|')]);last=key}},20);
 await wheel(dy);await sleep(3300);clearInterval(mon);out.push({label,tl,end:snap(),y:Math.round(scrollY)})};
// start at User Research end (?at=ur then scroll to the US top minus a bit)
const top=host.getBoundingClientRect().top+scrollY;scrollTo(0,top-innerHeight*1.2);await sleep(800);
// approach: native scroll until UR→US drive takes it
for(let i=0;i<6;i++){await step('in'+i,40);if(out[out.length-1].end.g[0].startsWith('done'))break}
await step('s1to2',40);await step('s2to1',-40);await step('s1to2b',40);
await step('out',40);await step('out2',40);await step('out3',40);
await step('back1',-40);await step('back2',-40);await step('back3',-40);await step('back4',-40);
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
