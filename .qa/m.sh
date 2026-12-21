#!/bin/bash
# usage: m.sh W H  — spot vs spot2 measurements + screenshots
Q="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa"; W=$1; H=$2
agent-browser set viewport $W $H >/dev/null 2>&1
for o in spot spot2; do
  agent-browser open "http://localhost:3000/proto/showcase/refinement?opt=$o" >/dev/null; agent-browser wait 2500 >/dev/null
  agent-browser eval "document.querySelector('.sc-panel__btn')?.click(); const s=document.createElement('style'); s.textContent='nextjs-portal{display:none!important}'; document.head.appendChild(s); 1" >/dev/null
  TOP=$(agent-browser eval "Math.round(scrollY+document.querySelector('.sc-b').getBoundingClientRect().top)" | tr -d '"')
  for st in 0.2 0.4 0.6 0.8 1; do
    agent-browser eval "scrollTo(0, $TOP - innerHeight*(1-$st))" >/dev/null; agent-browser wait 400 >/dev/null
    agent-browser screenshot "$Q/shots/${W}x${H}_${o}_q$st.png" >/dev/null
    agent-browser eval "(()=>{const c=document.querySelector('.hy-cover'),b=document.querySelector('.sc-b');return JSON.stringify({q:'$st',cov:getComputedStyle(c).backgroundColor,sc:getComputedStyle(b).backgroundColor,seamY:Math.round(b.getBoundingClientRect().top)})})()"
  done
  agent-browser eval "JSON.stringify({opt:document.querySelector('.rf').dataset.opt, caps:document.querySelectorAll('.sc-b .sc-cap').length, ovx:document.documentElement.scrollWidth-innerWidth, imgs:[...document.querySelectorAll('.sc-b .sc-f img')].map(i=>{const b=i.getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(v=>Math.round(v*10)/10).join(',')}).join(' | ')})"
  for rr in 0.5 1; do
    agent-browser eval "scrollTo(0, $TOP + innerHeight*0.6*$rr + 1)" >/dev/null; agent-browser wait 400 >/dev/null
    agent-browser screenshot "$Q/shots/${W}x${H}_${o}_r$rr.png" >/dev/null
    agent-browser eval "(()=>{const o=document.querySelector('.ov'),b=document.querySelector('.sc-b');return JSON.stringify({r:b.style.getPropertyValue('--r'),sc:getComputedStyle(b).backgroundColor,ov:getComputedStyle(o).backgroundColor})})()"
  done
done
