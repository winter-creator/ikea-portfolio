#!/bin/bash
# usage: shots2.sh W H "keys" — viewport shot + full section crop (reveals forced in) + geometry per variant
W=$1; H=$2; S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
D="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/desk-research/shots2"; mkdir -p "$D"
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
for k in $3; do
  ab open "http://localhost:3000/proto/desk-research/refinement?opt=$k&at=desk" >/dev/null; ab wait 2500 >/dev/null
  ab eval "document.querySelector('.drr-panel__btn').click()" >/dev/null; ab wait 200 >/dev/null
  ab screenshot "$D/${k}_${W}x${H}.png" >/dev/null
  G=$(ab eval 'JSON.stringify((()=>{const s=document.querySelector("[data-drr]");const sb=s.getBoundingClientRect();const clip=[];s.querySelectorAll("p,th,td,h2,h3,span,img").forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+0.5||b.left<-0.5||b.bottom>sb.bottom+0.5))clip.push(e.className||e.tagName)});return [Math.round(sb.top+scrollY),Math.round(s.offsetHeight),document.documentElement.scrollWidth-innerWidth,clip.length,[...s.querySelectorAll("td,th,.drc-vs__row p")].filter(e=>e.scrollWidth>e.clientWidth+1).length]})())')
  echo "$k ${W}x${H} [top,h,hOverflow,clipped,cellOverflow]=$G vh=$(node -e "const g=JSON.parse(JSON.parse(process.argv[1]));console.log((g[1]/$H).toFixed(2))" "$G")"
  if [ -n "$4" ]; then
    ab eval 'document.querySelectorAll("[data-reveal]").forEach(g=>g.dataset.reveal="in");document.querySelectorAll("[data-stage]").forEach(g=>g.dataset.in="1")' >/dev/null; ab wait 900 >/dev/null
    ab screenshot --full "$D/_raw.png" >/dev/null
    node -e 'const s=require("sharp");const g=JSON.parse(JSON.parse(process.argv[1]));(async()=>{const m=await s(process.argv[2]+"/_raw.png").metadata();await s(process.argv[2]+"/_raw.png").extract({left:0,top:g[0],width:m.width,height:Math.min(g[1],m.height-g[0])}).toFile(process.argv[2]+"/"+process.argv[3]+"_section_full.png")})()' "$G" "$D" "${k}_${W}"
    rm -f "$D/_raw.png"
  fi
done
