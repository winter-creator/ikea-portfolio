#!/bin/bash
# usage: final.sh W H — confirmed /proto/showcase vs refinement 04+ (spot2)
Q="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/shots"; W=$1; H=$2
RECT='[...document.querySelectorAll(".sc-b .sc-f img")].map(i=>{const b=i.getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(v=>Math.round(v*10)/10).join(",")}).join(" | ")'
agent-browser set viewport $W $H >/dev/null 2>&1
for u in "showcase" "showcase/refinement?opt=spot2"; do
  agent-browser open "http://localhost:3000/proto/$u" >/dev/null; agent-browser wait 2800 >/dev/null
  agent-browser eval "document.querySelector('.sc-panel__btn')?.click(); const s=document.createElement('style'); s.textContent='nextjs-portal{display:none!important}'; document.head.appendChild(s); 1" >/dev/null
  TOP=$(agent-browser eval "Math.round(scrollY+document.querySelector('.sc-b').getBoundingClientRect().top)" | tr -d '"')
  tag=$(echo $u | sed 's#[/?=]#_#g')
  agent-browser eval "scrollTo(0,0)" >/dev/null; agent-browser wait 300 >/dev/null
  echo "[$u] q0 cover: $(agent-browser eval "getComputedStyle(document.querySelector('.hy-cover')).backgroundColor")"
  for st in 0.1 0.3 0.5 0.7 0.85 1; do
    agent-browser eval "scrollTo(0, $TOP - innerHeight*(1-$st))" >/dev/null; agent-browser wait 350 >/dev/null
    agent-browser screenshot "$Q/F_${W}x${H}_${tag}_q$st.png" >/dev/null
    agent-browser eval "(()=>{const c=getComputedStyle(document.querySelector('.hy-cover')).backgroundColor,b=getComputedStyle(document.querySelector('.sc-b')).backgroundColor;return '$st '+(c===b?'MATCH ':'DIFF ')+b})()"
  done
  agent-browser eval "JSON.stringify({caps:document.querySelectorAll('.sc-b .sc-cap').length,h:document.querySelector('.sc-b h2').textContent+' '+getComputedStyle(document.querySelector('.sc-b h2')).fontSize+' '+getComputedStyle(document.querySelector('.sc-b h2')).fontWeight,ovx:document.documentElement.scrollWidth-innerWidth,panel:!!document.querySelector('.sc-panel'),imgs:$RECT})"
  for rr in 0.5 1; do
    agent-browser eval "scrollTo(0, $TOP + innerHeight*0.6*$rr + 1)" >/dev/null; agent-browser wait 350 >/dev/null
    agent-browser screenshot "$Q/F_${W}x${H}_${tag}_r$rr.png" >/dev/null
    agent-browser eval "(()=>{const o=getComputedStyle(document.querySelector('.ov')).backgroundColor,b=document.querySelector('.sc-b');const bb=getComputedStyle(b).backgroundColor;return 'r'+b.style.getPropertyValue('--r')+' '+(o===bb?'MATCH ':'DIFF ')+bb+' spot-op '+getComputedStyle(b,'::after').opacity})()"
  done
done
