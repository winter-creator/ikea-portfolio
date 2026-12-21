#!/usr/bin/env bash
# Desk Stage 02 → User Research transition (synthetic wheel). args: W H OPT
W=${1:-1920}; H=${2:-1080}; O=${3:-c}
ab(){ agent-browser --session urr "$@" 2>/dev/null; }
B="http://localhost:3000/proto/user-research/refinement?opt=$O"
HK='window.__w=(ms,d0,sign=1,x=innerWidth/2)=>new Promise(res=>{const s=performance.now();const id=setInterval(()=>{const t=performance.now()-s;if(t>ms){clearInterval(id);res();return}const d=Math.max(1,d0*Math.exp(-t/900))*sign;(document.elementFromPoint(x,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:d,bubbles:true,cancelable:true}))},30)});window.__sl=ms=>new Promise(r=>setTimeout(r,ms));window.__ur=()=>Math.round(document.querySelector("[data-urr]").getBoundingClientRect().top+scrollY);window.__s2=()=>{const b=document.querySelector(".dsk [data-stage=\"2\"]").getBoundingClientRect();return{top:Math.round(b.top+scrollY),bottom:Math.round(b.bottom+scrollY)}};1'
go(){ ab set media light >/dev/null; ab set viewport $W $H >/dev/null; ab open "$1" >/dev/null; ab wait 3000 >/dev/null; ab eval "$HK" >/dev/null; }
echo "1 one gesture at Stage 02 → User Research (+inertia swallowed):"; go "$B&at=s2"
ab eval '(async()=>{const y0=Math.round(scrollY);await __w(3500,120);await __sl(800);const u=document.querySelector("[data-urr]");return JSON.stringify({y0,s2:__s2(),urTop:__ur(),y:Math.round(scrollY),run:JSON.parse(u.dataset.autoRun||"null"),done:JSON.parse(u.dataset.autoDone||"null")})})()'
echo "2 long gesture from Stage 01 → only Stage 02 (no chain):"; go "$B&at=s2"
ab eval '(async()=>{scrollTo({top:document.querySelector(".dsk [data-stage=\"1\"]").getBoundingClientRect().top+scrollY,behavior:"instant"});await __sl(600);await __w(4000,120);await __sl(1000);const y1=Math.round(scrollY);await __w(4000,120);await __sl(1000);return JSON.stringify({s2:__s2(),urTop:__ur(),afterG1:y1,afterG2:Math.round(scrollY)})})()'
echo "3 upward input cancels the drive:"; go "$B&at=s2"
ab eval '(async()=>{__w(300,120);await __sl(500);await __w(150,-60,-1);await __sl(1500);return JSON.stringify({y:Math.round(scrollY),urTop:__ur(),state:document.querySelector("[data-urr]").dataset.autoState})})()'
echo "4 keyboard ArrowDown at Stage 02:"; go "$B&at=s2"
ab eval '(async()=>{window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));await __sl(1700);return JSON.stringify({y:Math.round(scrollY),urTop:__ur()})})()'
echo "5 inside User Research: plain scroll (no drive):"; ab eval '(async()=>{const y0=Math.round(scrollY);await __w(800,60);await __sl(900);return JSON.stringify({y0,y:Math.round(scrollY),state:document.querySelector("[data-urr]").dataset.autoState})})()'
