#!/bin/bash
# usage: shots.sh W H LW PM "s-list" — screenshots at section progress s (Overview top = (1−s)·vh); drive time t = acos(1−2s)/π·1200
W=$1; H=$2; LW=$3; PM=$4; SL=$5; OPT=${6:-pd-ap}; S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/pdap/shots"; mkdir -p "$OUT"
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/overview/refinement?opt=$OPT&line=scroll&map=visible&lw=$LW&pm=$PM" >/dev/null; ab wait 2600 >/dev/null
ab eval "const s=document.createElement('style');s.textContent='nextjs-portal,.ovr-panel,.ovr-panel__show{display:none!important}';document.head.appendChild(s);1" >/dev/null
for s in $SL; do
  ab eval "(()=>{const e=document.querySelector('.ovr-host [data-ovr]');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*(1-$s));return 1})()" >/dev/null; ab wait 450 >/dev/null
  ab screenshot "$OUT/${OPT}_${PM}_${LW}_${W}x${H}_s${s}.png" >/dev/null
done
echo "errors: $(ab errors 2>&1 | head -c 300)"
