#!/usr/bin/env bash
# final number glyph box + typography at direct access. args: W H COUNT [extra]
W=$1; H=$2; C=$3; X=${4:-}
S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/desk-research/refinement?opt=c3&chart=800&tm=arrival&count=$C&at=s1$X" >/dev/null; ab wait 2500 >/dev/null
ab eval '(()=>{const q=s=>document.querySelector(s);const n=q("[data-drr] .dsk-num__live")||q("[data-drr] .dsk-num");const rg=document.createRange();rg.selectNodeContents(n);const r=rg.getBoundingClientRect();const cs=getComputedStyle(n);const u=q("[data-drr] .dsk-units");
return JSON.stringify({y:scrollY,txt:n.textContent,glyph:[r.left,r.top+scrollY,r.width,r.height].map(v=>+v.toFixed(2)),font:[cs.fontFamily.slice(0,30),cs.fontSize,cs.fontWeight,cs.letterSpacing,cs.lineHeight,cs.color,cs.fontVariantNumeric],numBox:(b=>[b.left,b.top+scrollY,b.width,b.height].map(v=>+v.toFixed(2)))(q("[data-drr] .dsk-num").getBoundingClientRect()),n:getComputedStyle(u).getPropertyValue("--n"),sr:(q("[data-drr] .dsk-sr")||{}).textContent||null,ariaHiddenLive:n.getAttribute("aria-hidden")})})()'
