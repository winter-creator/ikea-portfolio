#!/bin/bash
# usage: drive.sh OPT — Cover → Showcase → Overview → Desk Research with 4 separate wheel gestures; then chaining + inner scroll checks
K=$1; W=1920; H=1080; S="--session drr"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/desk-research/refinement?opt=$K" >/dev/null; ab wait 2600 >/dev/null
ab eval "document.querySelector('.drr-panel__btn').click()" >/dev/null
ab mouse move 700 540 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
echo "  1 cover live: $(ab eval "document.querySelector('.hy-cover').dataset.live")"
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
echo "  2 showcase done: $(ab eval "document.querySelector('.sc-b').dataset.autoDone")"
ab mouse wheel 120 >/dev/null; ab wait 2000 >/dev/null
echo "  3 overview done: $(ab eval "document.querySelector('.sc .ov').dataset.autoDone")"
ab mouse wheel 120 >/dev/null; ab wait 2000 >/dev/null
echo "  4 desk: $(ab eval "JSON.stringify({run:document.querySelector('[data-drr]').dataset.autoRun,done:document.querySelector('[data-drr]').dataset.autoDone,deskTop:Math.round(document.querySelector('[data-drr]').getBoundingClientRect().top+scrollY),y:scrollY,r:document.querySelector('[data-drr]').style.getPropertyValue('--r')})")"
ab wait 400 >/dev/null
Y0=$(ab eval "scrollY"); ab mouse wheel 400 >/dev/null; ab wait 700 >/dev/null
echo "  5 inner scroll (fresh gesture, +400): $Y0 -> $(ab eval "scrollY") state $(ab eval "document.querySelector('[data-drr]').dataset.autoState")"
echo "  errors: $(ab errors 2>&1 | head -c 300)"; echo "  console: $(ab console 2>&1 | grep -iE 'error|hydrat' | head -5)"
