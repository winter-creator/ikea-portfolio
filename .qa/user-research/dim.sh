#!/usr/bin/env bash
# Round-2 dim motions: active / dim state, hover, selection freeze, reduced motion. args: MO
MO=${1:-deep}
ab(){ agent-browser --session urd "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport 1920 1080 >/dev/null
ab open "http://localhost:3000/proto/user-research/refinement?opt=cp&mo=$MO&at=ur" >/dev/null; ab wait 3000 >/dev/null
echo "== $MO"
ab eval '(async()=>{const s=t=>new Promise(r=>setTimeout(r,t));const it=[...document.querySelectorAll(".urc-item")];const op=(n,c)=>+getComputedStyle(n.querySelector(c)).opacity;const st=n=>[".ur-num",".urc-item__t",".urc-item__b"].map(c=>op(n,c).toFixed(2)).join("/");
for(let k=0;k<12;k++){scrollBy(0,30);await s(40)}await s(900);
const a=it.findIndex(n=>n.hasAttribute("data-active"));const hl=n=>{const h=n.querySelector(".urc-hl");return h?getComputedStyle(h).backgroundSize:"-"};
const out={active:a,activeOp:st(it[a]),activeHl:hl(it[a]),nextOp:st(it[a+1]),nextHl:hl(it[a+1])};
// hover: mouse move over next VOC
const r=it[a+1].querySelector(".urc-item__b").getBoundingClientRect();it[a+1].querySelector(".urc-item__b").dispatchEvent(new PointerEvent("pointermove",{pointerType:"mouse",bubbles:true,clientX:r.left+20,clientY:r.top+5}));await s(450);
out.hoverNextOp=st(it[a+1]);out.hoverActiveOp=st(it[a]);
// scroll clears hover, reading line decides
scrollBy(0,1);await s(450);out.afterScrollNextOp=st(it[a+1]);
// selection: select text inside a dim VOC (a+2)
const b=it[a+2].querySelector(".urc-item__b");const rg=document.createRange();rg.selectNodeContents(b);getSelection().removeAllRanges();getSelection().addRange(rg);await s(450);out.selOp=st(it[a+2]);getSelection().removeAllRanges();await s(450);out.selClearedOp=st(it[a+2]);
// drag-select freeze: pointerdown in list, scroll 400px, active must not change until pointerup
it[a].dispatchEvent(new PointerEvent("pointerdown",{button:0,bubbles:true}));const a0=a;scrollBy(0,400);await s(300);out.frozen=it.findIndex(n=>n.hasAttribute("data-active"))===a0;window.dispatchEvent(new PointerEvent("pointerup",{bubbles:true}));await s(300);out.afterUp=it.findIndex(n=>n.hasAttribute("data-active"));
out.dimVar=getComputedStyle(document.querySelector(".urcp")).getPropertyValue("--dim")+"/"+getComputedStyle(document.querySelector(".urcp")).getPropertyValue("--dim-body");
return JSON.stringify(out)})()'
echo "slider dim=0.6 via URL:"; ab open "http://localhost:3000/proto/user-research/refinement?opt=cp&mo=$MO&at=ur&dim=0.6&dimb=0.8" >/dev/null; ab wait 3000 >/dev/null
ab eval '(async()=>{await new Promise(r=>setTimeout(r,1200));const it=[...document.querySelectorAll(".urc-item")];const n=it.find(n=>!n.hasAttribute("data-active")&&n.dataset.in);return [".ur-num",".urc-item__t",".urc-item__b"].map(c=>(+getComputedStyle(n.querySelector(c)).opacity).toFixed(2)).join("/")+" panel:"+[...document.querySelectorAll(".urr-panel__contrast li")].map(l=>l.textContent).join(" | ")})()'
echo "reduced motion:"; ab set media light reduced-motion >/dev/null; ab open "http://localhost:3000/proto/user-research/refinement?opt=cp&mo=$MO&at=ur" >/dev/null; ab wait 3000 >/dev/null
ab eval '(async()=>{await new Promise(r=>setTimeout(r,800));scrollBy(0,600);await new Promise(r=>setTimeout(r,500));const o=[...document.querySelectorAll(".urc-item :is(.ur-num,.urc-item__t,.urc-item__b)")].map(n=>+getComputedStyle(n).opacity);return JSON.stringify({min:Math.min(...o),active:document.querySelectorAll("[data-active]").length})})()'
ab set media light >/dev/null
ab errors | grep -v "t.closest\|at \|^$" | head -3
