#!/bin/bash
# usage: trans.sh W H — Section transition QA on the comparison page
W=$1; H=$2; S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }
U="${3:-http://localhost:3000/proto/overview/refinement}"; Q="${4:-?opt=na-b}"; QN="${5:-?opt=na-b&ov=normal}"
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
G='JSON.stringify({y:Math.round(scrollY),st:document.querySelector(".sc .ov").dataset.autoState,top:Math.round((document.querySelector(".ovr-host [data-ovr]")||document.querySelector(".sc .ov")).getBoundingClientRect().top*10)/10,run:document.querySelector(".sc .ov").dataset.autoRun,done:document.querySelector(".sc .ov").dataset.autoDone,rev:document.querySelector("[data-reveal]")?.dataset.revealAt,r:document.querySelector(".sc-b").style.getPropertyValue("--r")})'
# 1) real wheel, three independent inputs
ab open "$U$Q" >/dev/null; ab wait 2600 >/dev/null; ab mouse move $((W/3)) $((H/2)) >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; echo "[$W x $H] wheel1 Cover: y=$(ab eval scrollY) live=$(ab eval "document.querySelector('.hy-cover').dataset.live")"
ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null; echo "  wheel2 Showcase: y=$(ab eval scrollY) formation=$(ab eval "document.querySelector('.sc-b').dataset.autoDone")"
ab wait 400 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null; echo "  wheel3 Overview: $(ab eval "$G")"
ab wait 1500 >/dev/null; echo "  +1.5s: $(ab eval "$G")"
# 2) one continuous synthetic gesture (16ms wheel stream, 5s) from Cover Live: must stop at Showcase complete
ab eval "(()=>{const h=document.querySelector('.sc .ov');delete h.dataset.autoRun;delete h.dataset.autoDone;scrollTo(0,0);return 1})()" >/dev/null; ab wait 600 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
ab eval "(()=>{window.__seen=[];const h=document.querySelector('.sc .ov');const mo=new MutationObserver(()=>__seen.push(h.dataset.autoState));mo.observe(h,{attributes:true,attributeFilter:['data-auto-state']});let n=0;const id=setInterval(()=>{const e=new WheelEvent('wheel',{deltaY:Math.max(4,60-n*0.2),bubbles:true,cancelable:true});document.elementFromPoint(innerWidth/3,innerHeight/2).dispatchEvent(e);if(++n>312)clearInterval(id)},16);return 1})()" >/dev/null
ab wait 5600 >/dev/null; echo "  one gesture 5s from Live: y=$(ab eval scrollY) formation=$(ab eval "document.querySelector('.sc-b').dataset.autoDone") overviewStates=$(ab eval "JSON.stringify(__seen)") run=$(ab eval "document.querySelector('.sc .ov').dataset.autoRun||'none'")"
# 3) fresh synthetic gesture after a pause → drive; overshoot stream after completion must be swallowed
ab eval "(()=>{const t=document.elementFromPoint(innerWidth/3,innerHeight/2);t.dispatchEvent(new WheelEvent('wheel',{deltaY:40,bubbles:true,cancelable:true}));let n=0;const id=setInterval(()=>{const e=new WheelEvent('wheel',{deltaY:30,bubbles:true,cancelable:true});t.dispatchEvent(e);window.__lastPrevented=e.defaultPrevented;if(++n>180)clearInterval(id)},16);return 1})()" >/dev/null
ab wait 3400 >/dev/null; echo "  fresh gesture + 2.9s inertia: $(ab eval "$G") lastInertiaPrevented=$(ab eval "__lastPrevented")"
# 4) upward input cancels
ab eval "scrollTo(0,JSON.parse(document.querySelector('.sc-b').dataset.autoDone).y);1" >/dev/null; ab wait 500 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 400 >/dev/null; ab mouse wheel -60 >/dev/null; ab wait 300 >/dev/null; Y1=$(ab eval scrollY); ab wait 600 >/dev/null
echo "  upward cancel: state=$(ab eval "document.querySelector('.sc .ov').dataset.autoState") y=$Y1 → $(ab eval scrollY) (stays)"
# 5) scrollbar / external scroll cancels
ab eval "scrollTo(0,JSON.parse(document.querySelector('.sc-b').dataset.autoDone).y);1" >/dev/null; ab wait 500 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 400 >/dev/null; ab eval "scrollTo(0,scrollY-150);1" >/dev/null; ab wait 300 >/dev/null; Y2=$(ab eval scrollY); ab wait 600 >/dev/null
echo "  scrollbar cancel: state=$(ab eval "document.querySelector('.sc .ov').dataset.autoState") y=$Y2 → $(ab eval scrollY)"
# 6) Viewer open: no drive
ab eval "scrollTo(0,JSON.parse(document.querySelector('.sc-b').dataset.autoDone).y);1" >/dev/null; ab wait 500 >/dev/null
ab eval "document.querySelectorAll('.sc-b .sc-shot')[3].click();1" >/dev/null; ab wait 500 >/dev/null; Y3=$(ab eval scrollY); ab mouse wheel 120 >/dev/null; ab wait 1400 >/dev/null
echo "  viewer open: open=$(ab eval "!!document.querySelector('.sc-viewer[open]')") state=$(ab eval "document.querySelector('.sc .ov').dataset.autoState") y=$Y3 → $(ab eval scrollY)"
ab press Escape >/dev/null; ab wait 500 >/dev/null
# 7) reverse scroll restores crossfade
ab eval "scrollTo(0,(document.querySelector('.ovr-host [data-ovr]')||document.querySelector('.sc .ov')).getBoundingClientRect().top+scrollY);1" >/dev/null; ab wait 300 >/dev/null; RA=$(ab eval "document.querySelector('.sc-b').style.getPropertyValue('--r')")
ab eval "scrollTo(0,JSON.parse(document.querySelector('.sc-b').dataset.autoDone).y);1" >/dev/null; ab wait 300 >/dev/null
echo "  reverse: r at Overview top=$RA, back at Showcase complete r=$(ab eval "document.querySelector('.sc-b').style.getPropertyValue('--r')") spot=$(ab eval "getComputedStyle(document.querySelector('.sc-b'),'::after').opacity")"
# 8) Cover range: inside-device wheel never starts this drive
ab eval "scrollTo(0,0);1" >/dev/null; ab wait 400 >/dev/null; echo "  at Cover top state=$(ab eval "document.querySelector('.sc .ov').dataset.autoState") (pending only after Showcase complete)"
# 9) normal scroll mode
ab open "$U$QN" >/dev/null; ab wait 2600 >/dev/null; ab mouse move $((W/3)) $((H/2)) >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 2200 >/dev/null; YA=$(ab eval scrollY); ab mouse wheel 120 >/dev/null; ab wait 1400 >/dev/null
echo "  ov=normal: state=$(ab eval "document.querySelector('.sc .ov').dataset.autoState||'off'") y=$YA → $(ab eval scrollY) (wheel delta only)"
echo "  errors: $(ab errors 2>&1 | head -c 300)"
# Live Device inside the Cover: tab click works, no scroll, no Overview drive
ab open "$U$Q" >/dev/null; ab wait 2600 >/dev/null; ab mouse move $((W/3)) $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
Y=$(ab eval scrollY); B=$(ab eval "[...document.querySelectorAll('.hy-cover .ika-tab')].map(t=>t.getAttribute('aria-selected')||t.getAttribute('aria-pressed')||t.className).join('|')")
ab eval "document.querySelectorAll('.hy-cover .ika-tab')[2]?.click();1" >/dev/null; ab wait 600 >/dev/null
echo "  live device tab: y=$Y→$(ab eval scrollY) before=$B after=$(ab eval "[...document.querySelectorAll('.hy-cover .ika-tab')].map(t=>t.getAttribute('aria-selected')||t.getAttribute('aria-pressed')||t.className).join('|')") ovState=$(ab eval "document.querySelector('.sc .ov').dataset.autoState")"
