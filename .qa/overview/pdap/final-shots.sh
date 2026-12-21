#!/bin/bash
# usage: final-shots.sh W H "s-list" — /proto/showcase at Overview progress s; prints state values used for the Figma states
W=$1; H=$2; SL=$3; S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/pdap/final"; mkdir -p "$OUT"
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/showcase" >/dev/null; ab wait 2600 >/dev/null
for s in $SL; do
  ab eval "(()=>{const e=document.querySelector('.sc .ov');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*(1-$s));return 1})()" >/dev/null; ab wait 500 >/dev/null
  echo "s=$s $(ab eval 'JSON.stringify((()=>{const ov=document.querySelector(".sc .ov"),el=ov.querySelector(".ovp"),sb=ov.getBoundingClientRect(),sc=document.querySelector(".sc-b");const on=el.querySelector(".ovp__on"),b=el.querySelector(".ovp__body").getBoundingClientRect(),g=el.querySelector(".ovp__goal p");return {ovTop:Math.round(sb.top),scTop:Math.round(sc.getBoundingClientRect().top),r:ov.style.getPropertyValue("--r"),bg:getComputedStyle(ov).backgroundColor,spot:getComputedStyle(sc,"::after").opacity,f:el.dataset.f,lampTopInSec:Math.round(b.top-sb.top),cordLen:Math.round(b.top-sb.top),on:getComputedStyle(on).opacity,p1:getComputedStyle(el.querySelector(".ovp__p1")).opacity,p2:getComputedStyle(el.querySelector(".ovp__p2")).opacity,rad:g.style.getPropertyValue("--rad"),bx:g.style.getPropertyValue("--bx"),by:g.style.getPropertyValue("--by")}})())')"
  ab screenshot "$OUT/final_${W}x${H}_s${s}.png" >/dev/null
done
