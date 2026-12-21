#!/bin/bash
# usage: geo.sh W H — 08-A+ final-state geometry per lamp width (cord axis, text boxes, lamp box, horizontal overlap)
W=$1; H=$2; S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
M='(()=>{const R=n=>Math.round(n*10)/10;const el=document.querySelector(".pd-ap");const sec=el.closest("[data-ovr]").getBoundingClientRect();const p=el.querySelector(".nx__line");const eb=el.getBoundingClientRect();const L=p.getTotalLength();const cx=eb.left+p.getPointAtLength(0).x;const T=p.getPointAtLength(L).y+eb.top-sec.top;
const r=s=>{const b=el.querySelector(s).getBoundingClientRect();return {l:R(b.left),r:R(b.right),t:R(b.top-sec.top),b:R(b.bottom-sec.top)}};
const ph=el.querySelector(".pd__photo").getBoundingClientRect();const sw=ph.width*381/408;
const o=x=>R(cx+sw/2-x);
const t=r(".nx__title"),i=r(".ovr-idx, .rx-e__head > :first-child"),p1=r(".nx-p1"),p2=r(".nx-p2"),g=r(".nx__goal p");
return JSON.stringify({cx:R(cx),secH:R(sec.height),img:[R(ph.width),R(ph.height)],shade:R(sw),cordW:getComputedStyle(p).strokeWidth,lampBox:{x:[R(cx-sw/2),R(cx+sw/2)],y:[R(-ph.height),R(T+ph.height*249/258)]},T:R(T),heading:t,index:i,p1,p2,goal:g,
overlapPx:{heading:R(cx-sw/2-t.r)+"(gap)",p1:o(p1.l),p2:o(p2.l),goal:o(g.l)},lampToGoal:R(g.t-(T+ph.height*249/258)),hOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth})})()'
for lw in 72 88 96 104 128; do
  ab open "http://localhost:3000/proto/overview/refinement?opt=pd-ap&at=overview&line=scroll&map=visible&lw=$lw&pm=static" >/dev/null; ab wait 2600 >/dev/null
  echo "== ${W}x${H} lw=$lw $(ab eval "$M" | sed 's/\\"/"/g')"
done
ab open "http://localhost:3000/proto/overview/refinement?opt=pd-a&at=overview&line=scroll&map=visible" >/dev/null; ab wait 2600 >/dev/null
echo "== ${W}x${H} 08-A $(ab eval "$(echo "$M" | sed 's/\.pd-ap/.pd-a/')" | sed 's/\\"/"/g')"
