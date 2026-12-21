#!/bin/bash
# usage: qa.sh W H — Overview variants at one viewport: geometry, overflow, image scale, crossfade match, screenshots
W=$1; H=$2; S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/shots5"; mkdir -p "$OUT"
ab set viewport $W $H >/dev/null
M='(()=>{const R=n=>Math.round(n*10)/10;const s=document.querySelector(".ovr-host [data-ovr]");const b=s.getBoundingClientRect();const vw=document.documentElement.clientWidth;
let over=[];for(const e of s.querySelectorAll("*")){const r=e.getBoundingClientRect();if(r.width&&(r.right>vw+0.5||r.left<-0.5)&&!e.closest("[class$=__fig]"))over.push(e.className||e.tagName)}
const imgs=[...s.querySelectorAll(".rx-c__svg,.rx-d__svg,.nx__route,.rx__surface,.nx__plane")].map(e=>{const r=e.getBoundingClientRect();return e.getAttribute("class")+":"+[R(r.left),R(r.top-b.top),R(r.width),R(r.height)].join("/")});const _x=[...s.querySelectorAll("img")].map(i=>{return {}});
const txt=[...s.querySelectorAll("p,h2,h3")].map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return [e.tagName,R(r.left),R(r.top-b.top),R(r.width),R(r.height),cs.fontSize,cs.lineHeight,cs.fontWeight,Math.round(r.height/parseFloat(cs.lineHeight))+"L"].join("/")});
return JSON.stringify({secH:R(b.height),hOverflow:document.documentElement.scrollWidth-vw,over:over.slice(0,5),imgs,txt})})()'
for o in g-c rx-a rx-b rx-c rx-d rx-e; do
  ab open "http://localhost:3000/proto/overview/refinement?opt=$o&at=overview&line=static" >/dev/null; ab wait 2200 >/dev/null
  ab eval "const s=document.createElement('style');s.textContent='nextjs-portal,.ovr-panel,.ovr-panel__show{display:none!important}';document.head.appendChild(s);1" >/dev/null
  ab wait 1400 >/dev/null
  echo "== $o ${W}x${H} $(ab eval "$M" | sed 's/\\"/"/g')"
  ab screenshot "$OUT/${o}_${W}x${H}.png" >/dev/null
  # crossfade midpoint: Overview top at 70% of viewport → r=0.5; Showcase vs Overview bg must match
  ab eval "(()=>{const s=document.querySelector('.ovr-host [data-ovr]');scrollTo(0,s.getBoundingClientRect().top+scrollY-innerHeight*0.7);return 1})()" >/dev/null; ab wait 500 >/dev/null
  echo "   r0.5: $(ab eval "(()=>{const s=document.querySelector('.ovr-host [data-ovr]'),sc=document.querySelector('.sc-b');return [s.style.getPropertyValue('--r'),sc.style.getPropertyValue('--r'),getComputedStyle(s).backgroundColor,getComputedStyle(sc).backgroundColor,getComputedStyle(sc,'::after').opacity].join(' | ')})()")"
  ab screenshot "$OUT/${o}_${W}x${H}_r05.png" >/dev/null
done
echo "errors: $(ab errors 2>&1 | head -c 600)"
echo "console: $(ab console 2>&1 | grep -iE 'error|warn|hydrat' | head -8)"
