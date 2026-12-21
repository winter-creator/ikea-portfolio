#!/bin/bash
# usage: cp-drive.sh MO — Overview complete → one wheel → Desk drive; logs unit fill vs time, then scrolls to ② / ③ and logs reveal times
MO=$1; S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport 1920 1080 >/dev/null
ab open "http://localhost:3000/proto/desk-research/refinement?opt=cp&mo=$MO&at=overview" >/dev/null; ab wait 2600 >/dev/null
ab eval "document.querySelector('.drr-panel__btn').click()" >/dev/null
ab eval '(()=>{window.__L=[];const d=document.querySelector("[data-drr]");const u=d.querySelector(".dcp-units");let t0=0;const f=now=>{const st=d.dataset.autoState;if(st==="running"&&!t0)t0=now;if(t0){__L.push([Math.round(now-t0),+u.style.getPropertyValue("--n")||0,Math.round(d.getBoundingClientRect().top)])}if(!t0||now-t0<1600)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()' >/dev/null
ab mouse move 700 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 2000 >/dev/null
ab eval 'JSON.stringify((()=>{const L=__L;const at=v=>L.find(r=>r[1]>=v)?.[0];return {frames:L.length,first:at(0.01),half:at(21),full:at(42),driveEnd:L.find(r=>r[2]<=0)?.[0],final:L.at(-1),cellsOn:[...document.querySelectorAll(".dcp-units span.is-on")].filter(s=>getComputedStyle(s,"::after").opacity==="1").length,cellsTotal:document.querySelectorAll(".dcp-units span").length}})())'
echo "  stages at arrival: $(ab eval 'JSON.stringify([...document.querySelectorAll("[data-stage]")].map(g=>[g.dataset.stage,g.dataset.armed||0,g.dataset.in||0]))')"
for st in 2 3; do
  ab eval "(()=>{const g=document.querySelector('[data-stage=\"$st\"]');window.scrollBy({top:g.getBoundingClientRect().top-innerHeight*0.5,behavior:'instant'});window.__t=performance.now();return 1})()" >/dev/null; ab wait 1400 >/dev/null
  echo "  stage $st: in after $(ab eval "Math.round(+document.querySelector('[data-stage=\"$st\"]').dataset.inAt-__t)")ms opacity=$(ab eval "getComputedStyle(document.querySelector('[data-stage=\"$st\"]')).opacity") keyBg=$(ab eval "getComputedStyle(document.querySelector('.dcp .is-key')).backgroundColor")"
done
ab eval "window.scrollTo(0,document.querySelector('[data-drr]').getBoundingClientRect().top+scrollY-300)" >/dev/null; ab wait 300 >/dev/null
echo "  reverse (300px above section top): n=$(ab eval "document.querySelector('.dcp-units').style.getPropertyValue('--n')") stage2/3 still in: $(ab eval 'JSON.stringify([...document.querySelectorAll("[data-stage]")].map(g=>g.dataset.in||0))')"
echo "  errors: $(ab errors 2>&1 | head -c 200)$(ab console 2>&1 | grep -iE 'error|hydrat' | head -3)"
