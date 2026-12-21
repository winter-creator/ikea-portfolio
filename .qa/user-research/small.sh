#!/usr/bin/env bash
# Reduced Motion + small viewports. args: MO
MO=${1:-focus}
ab(){ agent-browser --session urs "$@" 2>/dev/null; }
B="http://localhost:3000/proto/user-research/refinement?opt=cp&mo=$MO"
CHK='(async()=>{const s=t=>new Promise(r=>setTimeout(r,t));await s(1500);const it=[...document.querySelectorAll(".urc-item")];const h=document.querySelector(".urcp-head");const r=h.getBoundingClientRect();const ops=it.map(n=>+getComputedStyle(n).opacity);const t=it.map(n=>+getComputedStyle(n.querySelector(".urc-item__b")).opacity);return JSON.stringify({vh:innerHeight,headOp:+getComputedStyle(h).opacity,headTop:Math.round(r.top),headRight:Math.round(r.right),axis:innerWidth/2,armed:document.querySelectorAll("[data-armed]").length,active:it.findIndex(n=>n.hasAttribute("data-active")),minItemOp:Math.min(...ops),minBodyOp:Math.min(...t),still:document.querySelector("[data-urr]").hasAttribute("data-still")})})()'
for v in "1440 900" "1536 730"; do set -- $v; ab set media light >/dev/null; ab set viewport $1 $2 >/dev/null; ab open "$B&at=ur" >/dev/null; ab wait 3000 >/dev/null; echo "$MO $1x$2 at=ur:"; ab eval "$CHK"; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null; ab open "$B&at=ur" >/dev/null; ab wait 3000 >/dev/null; echo "$MO 1920 reduced-motion:"; ab eval "$CHK"
ab set media light >/dev/null
