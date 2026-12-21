#!/bin/bash
# usage: freeze5.sh W H OPT QUERY TAG — panel freeze at 0/25/50/75/100% (exact scroll positions), screenshot + path exposure
W=$1; H=$2; O=$3; Q=$4; T=$5; S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/shots5/frames"; mkdir -p "$OUT"
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/overview/refinement?opt=$O&$Q" >/dev/null; ab wait 2600 >/dev/null
ab eval "const s=document.createElement('style');s.textContent='nextjs-portal,.ovr-panel,.ovr-panel__show{display:none!important}';document.head.appendChild(s);1" >/dev/null
M='(()=>{const el=document.querySelector(".nx");const p=el.querySelector(".nx__line"),sv=p.ownerSVGElement.getBoundingClientRect(),L=p.getTotalLength(),vh=innerHeight;const f=+(el.dataset.f??(1-parseFloat(getComputedStyle(p).strokeDashoffset)));let on=0,dv=0;for(let i=0;i<=200;i++){const q=p.getPointAtLength(L*i/200);const v=sv.top+q.y<=vh;if(v)on++;if(v&&i/200<=f)dv++}const h=document.querySelector("[data-ovr] .nx__title").getBoundingClientRect().top;return "f="+f.toFixed(2)+" pathOnScreen="+(on/201*100).toFixed(0)+"% drawnOnScreen="+(dv/201*100).toFixed(0)+"% drawnOffScreen="+(Math.max(0,f*100-dv/201*100)).toFixed(0)+"% headingTop="+Math.round(h)+" secTop="+Math.round(document.querySelector("[data-ovr]").getBoundingClientRect().top)})()'
for p in 0 25 50 75 100; do
  ab eval "[...document.querySelectorAll('.ovr-panel button')].find(b=>b.textContent.trim()==='${p}%').click();1" >/dev/null; ab wait 450 >/dev/null
  echo "$O $T ${W}x$H p=$p :: $(ab eval "$M")"
  ab screenshot "$OUT/${O}_${T}_${W}_p${p}.png" >/dev/null
done
