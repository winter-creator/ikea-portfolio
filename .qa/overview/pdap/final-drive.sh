#!/bin/bash
# usage: final-drive.sh W H [shots] — /proto/showcase real 3-wheel path; per-frame lamp / ON / reveal / collision log; CLS
W=$1; H=$2; SHOT=$3; S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/pdap/final"; mkdir -p "$OUT"
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/showcase" >/dev/null; ab wait 2600 >/dev/null
ab eval "window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__cls+=e.value}).observe({type:'layout-shift',buffered:false});1" >/dev/null
ab mouse move $((W/3)) $((H/2)) >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
echo "  cover: $(ab eval "document.querySelector('.hy-cover').dataset.live")"
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
echo "  showcase: $(ab eval "document.querySelector('.sc-b').dataset.autoDone")"
echo "  imgs before drive: $(ab eval "JSON.stringify([...document.querySelectorAll('.sc .ovp__img')].map(i=>[i.currentSrc.split('?')[1]?.slice(0,40)||i.currentSrc.slice(-30),i.complete,i.naturalWidth]))")"
ab eval '(()=>{window.__log=[];const ov=document.querySelector(".sc .ov");const el=ov.querySelector(".ovp");const on=el.querySelector(".ovp__on");const ph=on;const its=[".ovp__p1",".ovp__p2",".ovp__goal p"].map(s=>el.querySelector(s));let t0=0,end=0;
const f=now=>{const st=ov.dataset.autoState;if(st==="running"&&!t0)t0=now;if(t0&&st!=="running"&&!end)end=now;
if(t0&&(!end||now-end<900)){const sb=ov.getBoundingClientRect();const lb=ph.getBoundingClientRect();const sw=lb.width*381/408;const cx=lb.left+lb.width/2;const shade={l:cx-sw/2,r:cx+sw/2,t:lb.top+lb.height*100/258,b:lb.top+lb.height*249/258};
const row={t:Math.round(now-t0),s:+(1-sb.top/innerHeight).toFixed(3),f:el.dataset.f,on:+getComputedStyle(on).opacity,light:+getComputedStyle(el.querySelector(".ovp__light")).opacity,e:[],hit:[]};
for(const n of its){const e=n.style.getPropertyValue("--e")?+n.style.getPropertyValue("--e"):(parseFloat(n.style.getPropertyValue("--rad"))>0?1:0);row.e.push(e);const b=n.getBoundingClientRect();const ox=Math.min(shade.r,b.right)-Math.max(shade.l,b.left),oy=Math.min(shade.b,b.bottom)-Math.max(shade.t,b.top);row.hit.push(ox>0&&oy>0&&e>0.02?1:0)}
row.rad=parseFloat(its[2].style.getPropertyValue("--rad"));__log.push(row)}
if(!end||now-end<900)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()' >/dev/null
ab wait 300 >/dev/null
ab mouse wheel 120 >/dev/null
if [ -n "$SHOT" ]; then for ms in 450 200 150 120 100 100 150 300 700; do ab wait $ms >/dev/null; ab screenshot "$OUT/drive_${W}x${H}_$(ab eval "__log.length?__log[__log.length-1].t:0").png" >/dev/null; done; else ab wait 2600 >/dev/null; fi
ab eval 'JSON.stringify((()=>{const L=__log;const first=(fn)=>L.find(fn)?.t;const R=L.at(-1);return {frames:L.length,p1:[first(r=>r.e[0]>0),first(r=>r.e[0]>=0.99)],p2:[first(r=>r.e[1]>0),first(r=>r.e[1]>=0.99)],lampRest:first(r=>r.f==="1.0000"),on:[first(r=>r.on>0.01),first(r=>r.on>=0.99)],goal:[first(r=>r.rad>0),first(r=>r.rad>=900)],driveEnd:first(r=>r.s>=0.999),collisions:L.filter(r=>r.hit.some(Boolean)).length,final:R}})())'
echo "  state: $(ab eval "JSON.stringify({y:scrollY,st:document.querySelector('.sc .ov').dataset.autoState,done:document.querySelector('.sc .ov').dataset.autoDone,cls:__cls})")"
echo "  errors: $(ab errors 2>&1 | head -c 300)"; echo "  console: $(ab console 2>&1 | grep -iE 'error|hydrat' | head -5)"
