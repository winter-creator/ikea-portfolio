#!/bin/bash
S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/pdap/final"; U="http://localhost:3000/proto/showcase"
ST='JSON.stringify((()=>{const ov=document.querySelector(".sc .ov"),el=ov.querySelector(".ovp");const o=s=>(+getComputedStyle(el.querySelector(s)).opacity).toFixed(2);return {y:Math.round(scrollY),s:(1-ov.getBoundingClientRect().top/innerHeight).toFixed(3),st:ov.dataset.autoState,f:el.dataset.f,on:o(".ovp__on"),p1:o(".ovp__p1"),p2:o(".ovp__p2"),rad:el.querySelector(".ovp__goal p").style.getPropertyValue("--rad")}})())'
TO='(s)=>{const e=document.querySelector(".sc .ov");scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*(1-s));return 1}'
ab set media light >/dev/null; ab set viewport 1920 1080 >/dev/null
ab open "$U" >/dev/null; ab wait 2600 >/dev/null
ab eval "($TO)(1)" >/dev/null; ab wait 400 >/dev/null; echo "at Overview: $(ab eval "$ST")"
ab reload >/dev/null; ab wait 2600 >/dev/null; echo "reload (restored y): $(ab eval "$ST")"
ab eval "($TO)(0.86)" >/dev/null; ab wait 300 >/dev/null; echo "reverse to s.86: $(ab eval "$ST")"
ab eval "($TO)(0.7)" >/dev/null; ab wait 300 >/dev/null; echo "reverse to s.70: $(ab eval "$ST")"
ab eval "($TO)(0.3)" >/dev/null; ab wait 300 >/dev/null; echo "reverse to s.30: $(ab eval "$ST")"
ab set viewport 1440 900 >/dev/null; ab wait 600 >/dev/null; echo "resize 1440 @s.3: $(ab eval "$ST")"
ab set viewport 1920 1080 >/dev/null; ab wait 600 >/dev/null
# upward cancel mid-drive + scrollbar cancel
ab open "$U" >/dev/null; ab wait 2600 >/dev/null; ab mouse move 640 540 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 500 >/dev/null; ab mouse wheel -80 >/dev/null; ab wait 150 >/dev/null; A=$(ab eval "$ST"); ab wait 900 >/dev/null
echo "upward cancel: $A → +900ms $(ab eval "$ST")"
ab screenshot "$OUT/cancel_upward.png" >/dev/null
ab eval "scrollTo(0,JSON.parse(document.querySelector('.sc-b').dataset.autoDone).y);1" >/dev/null; ab wait 500 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 600 >/dev/null; ab eval "scrollTo(0,scrollY-120);1" >/dev/null; ab wait 200 >/dev/null; B=$(ab eval "$ST"); ab wait 800 >/dev/null
echo "scrollbar cancel: $B → +800ms $(ab eval "$ST")"
# one gesture chain guard: continuous 5s wheel stream from Cover Live must stop at Showcase complete
ab eval "scrollTo(0,0);1" >/dev/null; ab wait 600 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
ab eval "(()=>{let n=0;const t=document.elementFromPoint(innerWidth/3,innerHeight/2);const id=setInterval(()=>{t.dispatchEvent(new WheelEvent('wheel',{deltaY:Math.max(4,60-n*0.2),bubbles:true,cancelable:true}));if(++n>312)clearInterval(id)},16);return 1})()" >/dev/null; ab wait 5600 >/dev/null
echo "one gesture from Live: y=$(ab eval scrollY) showcaseDone=$(ab eval "document.querySelector('.sc-b').dataset.autoDone") ovState=$(ab eval "document.querySelector('.sc .ov').dataset.autoState")"
# Viewer + Live Device
ab eval "scrollTo(0,JSON.parse(document.querySelector('.sc-b').dataset.autoDone).y);1" >/dev/null; ab wait 500 >/dev/null
ab eval "document.querySelectorAll('.sc-b .sc-shot')[3].click();1" >/dev/null; ab wait 500 >/dev/null; Y=$(ab eval scrollY); ab mouse wheel 120 >/dev/null; ab wait 1300 >/dev/null
echo "viewer: open=$(ab eval "!!document.querySelector('.sc-viewer[open]')") y $Y→$(ab eval scrollY) lock=$(ab eval "getComputedStyle(document.documentElement).overflow")"
ab press Escape >/dev/null; ab wait 400 >/dev/null; echo "viewer closed: open=$(ab eval "!!document.querySelector('.sc-viewer[open]')")"
echo "errors: $(ab errors 2>&1 | head -c 300)"; echo "console: $(ab console 2>&1 | grep -iE 'error|hydrat' | head -5)"
# Reduced Motion
ab set media light reduced-motion >/dev/null; ab open "$U" >/dev/null; ab wait 2600 >/dev/null
ab eval "($TO)(0.5)" >/dev/null; ab wait 500 >/dev/null; echo "RM s.5: $(ab eval "$ST") rm=$(ab eval "matchMedia('(prefers-reduced-motion: reduce)').matches")"
ab screenshot "$OUT/rm_s05.png" >/dev/null
ab set media light >/dev/null
# 390
ab set viewport 390 844 >/dev/null; ab open "$U" >/dev/null; ab wait 2600 >/dev/null; ab eval "($TO)(1)" >/dev/null; ab wait 500 >/dev/null
echo "390: $(ab eval "$ST") hOv=$(ab eval "document.documentElement.scrollWidth-document.documentElement.clientWidth") lamp=$(ab eval "getComputedStyle(document.querySelector('.sc .ovp__lamp')).display") secH=$(ab eval "Math.round(document.querySelector('.sc .ov').getBoundingClientRect().height)")"
ab screenshot "$OUT/m390.png" >/dev/null
ab set viewport 1920 1080 >/dev/null
