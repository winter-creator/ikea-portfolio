#!/usr/bin/env bash
# /proto/showcase full flow: Cover → Showcase → Overview → Desk s1 → s2 (+1 extra), one synthetic inertial stream (30ms) per gesture
W=${1:-1920}; H=${2:-1080}
S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/showcase" >/dev/null; ab wait 3500 >/dev/null
ab eval 'window.__stream=(ms,d0)=>new Promise(res=>{const t0=performance.now();const id=setInterval(()=>{const t=performance.now()-t0;if(t>ms){clearInterval(id);res();return}const d=Math.max(1,d0*Math.exp(-t/900));(document.elementFromPoint(innerWidth/2,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:d,bubbles:true,cancelable:true}))},30)});window.__st=()=>{const q=s=>document.querySelector(s);const ds=e=>e?{state:e.dataset.autoState,done:e.dataset.autoDone}:null;const d=q(".dsk");const s2=q(".dsk__s2");return {y:Math.round(scrollY),ov:Math.round(q(".sc .ov").getBoundingClientRect().top+scrollY),desk:Math.round(d.getBoundingClientRect().top+scrollY),s2top:Math.round(s2.getBoundingClientRect().top+scrollY),deskHook:ds(d),stageHook:ds(q(".dsk__in")),n:getComputedStyle(q(".dsk-units")).getPropertyValue("--n"),s2:{in:s2.dataset.in,focus:s2.dataset.focus},rows:[...document.querySelectorAll(".dsk-vs__row")].map(r=>r.dataset.in||"-").join(",")}};1' >/dev/null
for g in 1 2 3 4 5 6; do
  echo "gesture $g: $(ab eval 'window.__stream(3500,120).then(()=>new Promise(r=>setTimeout(r,800))).then(()=>JSON.stringify(window.__st()))')"
done
