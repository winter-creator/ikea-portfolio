#!/usr/bin/env bash
# C++ stage flow QA: args W H. Overview -> s1 -> s2 -> s3 with long inertial streams (30ms events).
W=${1:-1920}; H=${2:-1080}; OPT=${3:-cpp}
S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/desk-research/refinement?opt=$OPT&at=overview" >/dev/null; ab wait 2600 >/dev/null
ab eval "document.querySelector('.drr-panel__btn')?.click()" >/dev/null
HELP='window.__stream=(ms,d0)=>new Promise(res=>{const t0=performance.now();const id=setInterval(()=>{const t=performance.now()-t0;if(t>ms){clearInterval(id);res();return}const d=Math.max(1,d0*Math.exp(-t/900));(document.elementFromPoint(innerWidth/2,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:d,bubbles:true,cancelable:true}))},30)});window.__snap=()=>{const d=document.querySelector("[data-drr]");const st=[...d.querySelectorAll("[data-stage]")].map(s=>Math.round(s.getBoundingClientRect().top+scrollY));const root=d.querySelector(".dcp");const rows=[...d.querySelectorAll(".dcp-vs__row")];const s2=d.querySelector(".dcp__s2")||{dataset:{}},s3=d.querySelector(".dcp__s3");return {y:Math.round(scrollY),stages:st,run:root.dataset.autoRun&&JSON.parse(root.dataset.autoRun),done:root.dataset.autoDone&&JSON.parse(root.dataset.autoDone),s2:{in:s2.dataset.in,focus:s2.dataset.focus,armed:s2.dataset.armed},s3:{in:s3.dataset.in,focus:s3.dataset.focus},rows:rows.map(r=>r.dataset.in||"-"),n:getComputedStyle(d.querySelector(".dcp-units")).getPropertyValue("--n")}};1'
ab eval "$HELP" >/dev/null
for g in 1 2 3 4; do
  echo "gesture $g: $(ab eval 'window.__stream(3500,120).then(()=>new Promise(r=>setTimeout(r,700))).then(()=>JSON.stringify(window.__snap()))')"
done
