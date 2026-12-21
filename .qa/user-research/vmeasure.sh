#!/usr/bin/env bash
# vertical alignment: Overview / Desk Stage 01 / User Research. args: W H ALIGN
W=${1:-1920}; H=${2:-1080}; AL=${3:-original}
ab(){ agent-browser --session urv "$@" 2>/dev/null; }
B="http://localhost:3000/proto/user-research/refinement?opt=cp&mo=focused&dim=0.3&align=$AL"
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
M='window.__m=(sel)=>{const o={};for(const [k,s] of Object.entries(sel)){const e=document.querySelector(s);o[k]=e?Math.round(e.getBoundingClientRect().top)+(s.includes("|b")?"":""):null}return o};window.__tb=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return Math.round(b.top)+"–"+Math.round(b.bottom)};1'
if [ "$AL" = original ]; then
ab open "$B&at=overview" >/dev/null; ab wait 3500 >/dev/null; ab eval "$M" >/dev/null
echo "Overview ${W}x${H}:"; ab eval 'JSON.stringify({index:__tb(".ovp__head > :first-child"),heading:__tb(".ovp__head > :nth-child(2)"),rightFirst:__tb(".ovp__process > :first-child"),process:__tb(".ovp__process"),sec:__tb(".sc .ov")})'
ab open "$B&at=s1" >/dev/null; ab wait 3500 >/dev/null; ab eval "$M" >/dev/null
echo "Desk S1 ${W}x${H}:"; ab eval 'JSON.stringify({index:__tb(".dsk__head > :first-child"),heading:__tb(".dsk__head > :nth-child(2)"),leadFirst:__tb(".dsk__lead > :first-child"),leadSecond:__tb(".dsk__lead > :nth-child(2)"),lead:__tb(".dsk__lead"),s1:__tb(".dsk [data-stage=\"1\"]")})'
fi
ab open "$B&at=ur" >/dev/null; ab wait 3500 >/dev/null; ab eval "$M" >/dev/null
echo "UR align=$AL ${W}x${H} (section top=0):"
ab eval '(async()=>{await new Promise(r=>setTimeout(r,1500));const it=document.querySelectorAll(".urc-item");const vis=[...it].map((n,i)=>{const b=n.getBoundingClientRect();return b.top<innerHeight?(b.bottom<=innerHeight?"V"+(i+1):"v"+(i+1)+"("+Math.round(b.top)+")"):null}).filter(Boolean);const sec=document.querySelector("[data-urr]");return JSON.stringify({index:__tb(".urcp-head > :first-child"),heading:__tb(".urcp-head > :nth-child(2)"),sentence:__tb(".urcp-r > .ur-body"),voc1num:__tb(".urc-item .ur-num"),voc1title:__tb(".urc-item .urc-item__t"),voc1body:__tb(".urc-item .urc-item__b"),secH:Math.round(sec.offsetHeight),firstScreen:vis.join(" "),overflowX:document.documentElement.scrollWidth>innerWidth})})()'
