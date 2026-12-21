#!/bin/bash
# usage: auto-edge.sh W H — cancel / scrollbar / keyboard / Live Device / Viewer / reverse-scroll checks
W=$1; H=$2; ab(){ agent-browser "$@"; }
S='(()=>{const b=document.querySelector(".sc-b");return JSON.stringify({y:Math.round(scrollY),st:b.dataset.autoState,q:b.style.getPropertyValue("--q"),run:b.dataset.autoRun||null})})()'
fresh(){ ab open "http://localhost:3000/proto/showcase?qa" >/dev/null; ab wait 2600 >/dev/null; ab eval "document.querySelector('.sc-panel__btn')?.click();const s=document.createElement('style');s.textContent='nextjs-portal{display:none!important}';document.head.appendChild(s);1" >/dev/null; ab mouse move 120 $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; }
ab set viewport $W $H >/dev/null 2>&1
fresh; echo "live: $(ab eval "$S")"
ab mouse wheel 120 >/dev/null; ab wait 500 >/dev/null; echo "mid-drive: $(ab eval "$S")"
ab mouse wheel -120 >/dev/null; ab wait 150 >/dev/null; A=$(ab eval "$S"); ab wait 900 >/dev/null; echo "up-wheel cancel: $A -> after 0.9s $(ab eval "$S")"
fresh; ab mouse wheel 120 >/dev/null; ab wait 450 >/dev/null; ab eval "scrollTo({top:1500,behavior:'instant'});1" >/dev/null; ab wait 500 >/dev/null; echo "external scroll (scrollbar) mid-drive: $(ab eval "$S")"
# mid-formation (scrollbar placed) + new wheel completes the rest with scaled time
ab wait 300 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1300 >/dev/null; echo "resume from mid: $(ab eval "$S") done=$(ab eval "document.querySelector('.sc-b').dataset.autoDone")"
fresh; ab eval "document.activeElement.blur();1" >/dev/null; ab press ArrowDown >/dev/null; ab wait 1500 >/dev/null; echo "ArrowDown at Live: $(ab eval "$S")"
fresh; ab press PageDown >/dev/null; ab wait 1500 >/dev/null; echo "PageDown at Live: $(ab eval "$S")"
fresh; ab press Space >/dev/null; ab wait 1500 >/dev/null; echo "Space at Live: $(ab eval "$S")"
fresh; ab eval "document.querySelector('.hy-cover__live button')?.focus(); document.activeElement.tagName+'.'+document.activeElement.className" ; ab press Space >/dev/null; ab wait 1500 >/dev/null; echo "Space on focused Live Device button: $(ab eval "$S")"
# Live Device inner scroll
fresh; P=$(ab eval "(()=>{const r=document.querySelector('.hy-cover__live .ika-scroll:not([hidden])').getBoundingClientRect();return Math.round(r.left+r.width/2)+' '+Math.round(r.top+r.height/2)})()" | tr -d '"')
ab mouse move $P >/dev/null; ab mouse wheel 200 >/dev/null; ab wait 1300 >/dev/null
echo "wheel over Live Device ($P): $(ab eval "$S") inner scrollTop=$(ab eval "document.querySelector('.hy-cover__live .ika-scroll:not([hidden])').scrollTop")"
# Viewer open at Live (programmatic) → wheel must not start
fresh; ab eval "document.querySelector('.sc-shot').click();1" >/dev/null; ab wait 400 >/dev/null; ab mouse move 120 $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1300 >/dev/null
echo "viewer open: $(ab eval "$S") dialog=$(ab eval "!!document.querySelector('.sc-viewer[open]')")"
ab press Escape >/dev/null; ab wait 300 >/dev/null; echo "viewer closed: dialog=$(ab eval "!!document.querySelector('.sc-viewer[open]')") $(ab eval "$S")"
# reverse scroll restore after completion
fresh; ab mouse wheel 120 >/dev/null; ab wait 1600 >/dev/null; ab wait 300 >/dev/null
for i in 1 2 3 4 5 6 7 8 9 10; do ab mouse wheel -120 >/dev/null; done; ab wait 400 >/dev/null; echo "reverse 10x: $(ab eval "$S") cover live=$(ab eval "document.querySelector('.hy-cover').dataset.live")"
