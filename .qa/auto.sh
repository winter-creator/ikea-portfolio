#!/bin/bash
# usage: auto.sh W H [dur] [ease] — Cover → Showcase two-step Auto Complete (real wheel via CDP + synthetic inertia)
W=$1; H=$2; D=${3:-1200}; E=${4:-sine}; Q="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/shots"
ab(){ agent-browser "$@"; }
ab set viewport $W $H >/dev/null 2>&1
ab open "http://localhost:3000/proto/showcase?qa&dur=$D&ease=$E" >/dev/null; ab wait 2800 >/dev/null
ab eval "document.querySelector('.sc-panel__btn')?.click(); const s=document.createElement('style'); s.textContent='nextjs-portal{display:none!important}'; document.head.appendChild(s);
window.__lt=[]; new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true});
window.__log=[]; const c=document.querySelector('.hy-cover'), b=document.querySelector('.sc-b');
(function f(t){ __log.push([Math.round(t), Math.round(scrollY*10)/10, c.dataset.autoState, b.dataset.autoState, b.style.getPropertyValue('--q'), b.parentElement.style.getPropertyValue('--qc')]); requestAnimationFrame(f); })(performance.now());
window.__ie=[]; window.__inertia=(ms)=>{ window.__ie=[]; const t0=performance.now(); const id=setInterval(()=>{ const k=(performance.now()-t0)/ms; if(k>=1){clearInterval(id);return;} const tg=document.elementFromPoint(120, innerHeight/2)||document.body; const ev=new WheelEvent('wheel',{deltaY:Math.max(1,60*(1-k)),bubbles:true,cancelable:true}); tg.dispatchEvent(ev); window.__ie.push([Math.round(performance.now()-t0), ev.defaultPrevented?1:0, c.dataset.autoState, b.dataset.autoState]); },16); };
window.__geo=()=>{ const vh=innerHeight; return { coverEnd: Math.round((scrollY+c.getBoundingClientRect().top+c.offsetHeight-vh)*10)/10, showTop: Math.round((scrollY+b.getBoundingClientRect().top)*10)/10, ovTop: Math.round((scrollY+document.querySelector('.ov').getBoundingClientRect().top)*10)/10 }; }; 1" >/dev/null
echo "== ${W}x${H} dur=$D ease=$E geo $(ab eval 'JSON.stringify(__geo())')"
ab mouse move 120 $((H/2)) >/dev/null
# step 1: one real wheel + 3s synthetic trackpad inertia
ab mouse wheel 120 >/dev/null; ab eval "__inertia(3000);1" >/dev/null; ab wait 3600 >/dev/null
echo "after step1: $(ab eval "JSON.stringify({y:scrollY, cover:document.querySelector('.hy-cover').dataset.autoState, live:document.querySelector('.hy-cover').dataset.live, sc:document.querySelector('.sc-b').dataset.autoState, run:document.querySelector('.sc-b').dataset.autoRun||null, q:document.querySelector('.sc-b').style.getPropertyValue('--q')})")"
ab screenshot "$Q/A_${W}x${H}_step1.png" >/dev/null
echo "step1 inertia (cover/sc state: first ms,last ms,count): $(ab eval '(()=>{const g={}; for(const [t,p,cs,ss] of __ie){const k=cs+"/"+ss+(p?":prevented":":passed"); g[k]=g[k]||[t,t,0]; g[k][1]=t; g[k][2]++;} return JSON.stringify(g)})()')"
# step 2: new independent wheel + inertia
ab eval "__mark=__log.length;1" >/dev/null
ab mouse wheel 120 >/dev/null; ab eval "__inertia(2500);1" >/dev/null; ab wait 3400 >/dev/null
echo "after step2: $(ab eval "(()=>{const b=document.querySelector('.sc-b');return JSON.stringify({y:scrollY, run:b.dataset.autoRun, done:b.dataset.autoDone, st:b.dataset.autoState, q:b.style.getPropertyValue('--q'), qc:b.parentElement.style.getPropertyValue('--qc'), r:b.style.getPropertyValue('--r'), bg:getComputedStyle(b).backgroundColor, cover:getComputedStyle(document.querySelector('.hy-cover')).backgroundColor, showTop:Math.round(b.getBoundingClientRect().top*10)/10, ovx:document.documentElement.scrollWidth-innerWidth})})()")"
echo "frames: $(ab eval "(()=>{const L=__log.slice(__mark).filter(r=>r[3]==='running'); if(!L.length) return 'none'; const t0=L[0][0]; const pick=[0,.25,.5,.75,1].map(k=>L[Math.min(L.length-1,Math.round(k*(L.length-1)))]); return L.length+' frames, '+(L[L.length-1][0]-t0)+'ms; samples(t,y,q,qc): '+pick.map(r=>[r[0]-t0,r[1],r[4],r[5]].join('/')).join('  ')})()")"
ab screenshot "$Q/A_${W}x${H}_step2_${D}_${E}.png" >/dev/null
echo "step2 inertia: $(ab eval '(()=>{const g={}; for(const [t,p,cs,ss] of __ie){const k=cs+"/"+ss+(p?":prevented":":passed"); g[k]=g[k]||[t,t,0]; g[k][1]=t; g[k][2]++;} return JSON.stringify(g)})()')"
# step 3: next independent wheel scrolls normally
ab wait 300 >/dev/null; Y0=$(ab eval "scrollY"); ab mouse wheel 120 >/dev/null; ab wait 600 >/dev/null
echo "step3 normal scroll: $Y0 -> $(ab eval "scrollY") sc=$(ab eval "document.querySelector('.sc-b').dataset.autoState")"
echo "longtasks: $(ab eval "JSON.stringify({lt:__lt.slice(-5), runStart: __log[__mark] && __log[__mark][0]})")"
