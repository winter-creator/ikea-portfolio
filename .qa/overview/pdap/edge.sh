#!/bin/bash
S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/pdap/shots"
U="http://localhost:3000/proto/overview/refinement?opt=pd-ap&line=scroll&map=visible&lw=88&pm=light"
ST='JSON.stringify((()=>{const el=document.querySelector(".pd-ap");const e=[".nx-p1",".nx-p2",".nx__goal p"].map(s=>{const n=el.querySelector(s);return getComputedStyle(n).opacity+"/"+(n.style.getPropertyValue("--e")||"-")});return {y:Math.round(scrollY),st:document.querySelector(".sc .ov").dataset.autoState,f:el.dataset.f,v:el.dataset.v,e,lit:getComputedStyle(el.querySelector(".pd__light")).opacity,lamp:el.querySelector(".pd__body").style.transform}})())'
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null
# 1 direct access
ab open "$U&at=overview" >/dev/null; ab wait 2600 >/dev/null; echo "direct: $(ab eval "$ST")"
# 2 refresh at Overview
ab reload >/dev/null; ab wait 2600 >/dev/null; echo "reload: $(ab eval "$ST")"
# 3 reverse scroll: back to Showcase complete, then mid
ab eval "(()=>{const e=document.querySelector('.ovr-host [data-ovr]');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.3);return 1})()" >/dev/null; ab wait 400 >/dev/null; echo "reverse s=0.7: $(ab eval "$ST")"
ab eval "(()=>{const e=document.querySelector('.ovr-host [data-ovr]');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.2);return 1})()" >/dev/null; ab wait 400 >/dev/null; echo "reverse s=0.2: $(ab eval "$ST")"
# 4 lamp width switch at s=0.88 keeps consistent state
ab eval "(()=>{const e=document.querySelector('.ovr-host [data-ovr]');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.88);return 1})()" >/dev/null; ab wait 400 >/dev/null; echo "s=0.88 lw88: $(ab eval "$ST")"
ab eval "[...document.querySelectorAll('.ovr-panel button')].find(b=>b.textContent.trim()==='104').click();1" >/dev/null; ab wait 500 >/dev/null; echo "s=0.88 lw104: $(ab eval "$ST") url=$(ab eval 'location.search')"
# 5 upward cancel during the real drive
ab open "$U" >/dev/null; ab wait 2600 >/dev/null; ab mouse move 640 540 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 750 >/dev/null; ab mouse wheel -80 >/dev/null; ab wait 150 >/dev/null; A=$(ab eval "$ST"); ab wait 800 >/dev/null
echo "cancel@750ms: $A"; echo "   +800ms: $(ab eval "$ST")"
ab screenshot "$OUT/cancel_88_light.png" >/dev/null
# 6 viewport resize mid-state
ab set viewport 1440 900 >/dev/null; ab wait 600 >/dev/null; echo "resize→1440: $(ab eval "$ST")"
# 7 option switch pd-a ↔ pd-ap
ab set viewport 1920 1080 >/dev/null; ab open "$U&at=overview" >/dev/null; ab wait 2600 >/dev/null
ab eval "[...document.querySelectorAll('.ovr-panel button')].find(b=>b.textContent.startsWith('08-A Photo')).click();1" >/dev/null; ab wait 500 >/dev/null
ab eval "[...document.querySelectorAll('.ovr-panel button')].find(b=>b.textContent.startsWith('08-A+')).click();1" >/dev/null; ab wait 600 >/dev/null; echo "switch back: $(ab eval "$ST")"
echo "errors: $(ab errors 2>&1 | head -c 400)"; echo "console: $(ab console 2>&1 | grep -iE 'error|warn|hydrat' | head -5)"
# 8 reduced motion
ab set media light reduce >/dev/null; ab open "$U" >/dev/null; ab wait 2600 >/dev/null
ab eval "(()=>{const e=document.querySelector('.ovr-host [data-ovr]');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.6);return 1})()" >/dev/null; ab wait 500 >/dev/null
echo "RM s=0.6: $(ab eval "$ST")"; ab screenshot "$OUT/rm_88_light_s06.png" >/dev/null
ab set media light no-preference >/dev/null
