#!/bin/bash
# usage: edge5.sh W H OPT — interruption / reverse / re-entry / normal scroll / resize for 07 line motion
W=$1; H=$2; O=$3; S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }; U="http://localhost:3000/proto/overview/refinement?opt=$O"
F='(()=>{const t=document.querySelector("[data-ovr]").getBoundingClientRect().top;return "f="+document.querySelector(".rx").dataset.f+" s="+(1-t/innerHeight).toFixed(3)+" st="+document.querySelector(".sc .ov").dataset.autoState})()'
TOSC='(()=>{scrollTo(0,Math.ceil(document.querySelector(".sc .sc-b").getBoundingClientRect().top+scrollY));return 1})()'
TOP='(()=>{const t=document.querySelector("[data-ovr]").getBoundingClientRect().top+scrollY;return t})()'
ab set viewport $W $H >/dev/null
prep(){ ab open "$U&$1" >/dev/null; ab wait 2600 >/dev/null; ab mouse move $((W/3)) $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 2000 >/dev/null; }
# C scroll-linked: arrival, reverse to 50%, back to Showcase, re-enter by drive
prep "line=scroll&map=visible"; ab mouse wheel 120 >/dev/null; ab wait 1500 >/dev/null; echo "[C] arrived: $(ab eval "$F")"
ab eval "(()=>{const sc=Math.ceil(document.querySelector('.sc .sc-b').getBoundingClientRect().top+scrollY),to=Math.ceil(document.querySelector('[data-ovr]').getBoundingClientRect().top+scrollY);scrollTo(0,(sc+to)/2);return 1})()" >/dev/null; ab wait 300 >/dev/null; echo "[C] reverse to 50%: $(ab eval "$F")"
ab eval "$TOSC" >/dev/null; ab wait 300 >/dev/null; echo "[C] back at Showcase: $(ab eval "$F")"
ab wait 400 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 600 >/dev/null; echo "[C] re-drive mid: $(ab eval "$F")"; ab wait 1000 >/dev/null; echo "[C] re-drive end: $(ab eval "$F")"
# C upward input mid-drive: line stops with the scroll
ab eval "$TOSC" >/dev/null; ab wait 500 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 650 >/dev/null; ab mouse wheel -60 >/dev/null; ab wait 300 >/dev/null; A1=$(ab eval "$F"); ab wait 800 >/dev/null; echo "[C] upward cancel: $A1 → +0.8s $(ab eval "$F")"
# B overlap: cancel by upward input after the trigger → hold; next drive resumes
prep "line=overlap&ot=geo"; ab mouse wheel 120 >/dev/null; ab wait 900 >/dev/null; ab mouse wheel -60 >/dev/null; ab wait 200 >/dev/null; B1=$(ab eval "$F"); ab wait 1200 >/dev/null; echo "[B] upward cancel after trigger: $B1 → +1.2s $(ab eval "$F")"
ab wait 300 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null; echo "[B] next drive resumes: $(ab eval "$F")"
# B scrollbar (external scroll) mid-drive
ab eval "$TOSC" >/dev/null; ab wait 600 >/dev/null; echo "[B] back at Showcase (reset): $(ab eval "$F")"; ab mouse wheel 120 >/dev/null; ab wait 850 >/dev/null; ab eval "scrollTo(0,scrollY-200);1" >/dev/null; ab wait 200 >/dev/null; B2=$(ab eval "$F"); ab wait 1000 >/dev/null; echo "[B] scrollbar cancel: $B2 → +1.0s $(ab eval "$F")"
# A: replay policy
prep "line=draw"; ab mouse wheel 120 >/dev/null; ab wait 2400 >/dev/null; echo "[A] arrived +1.2s: $(ab eval "$F")"
ab eval "(()=>{scrollTo(0,scrollY-innerHeight*0.3);return 1})()" >/dev/null; ab wait 300 >/dev/null; echo "[A] partial reverse (Overview still visible): $(ab eval "$F")"
ab eval "$TOSC" >/dev/null; ab wait 300 >/dev/null; echo "[A] back at Showcase: $(ab eval "$F")"
ab wait 300 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1300 >/dev/null; echo "[A] re-drive arrival: $(ab eval "$F")"; ab wait 1100 >/dev/null; echo "[A] +1.1s: $(ab eval "$F")"
# normal scroll mode
for q in "line=overlap&ot=geo" "line=scroll&map=visible" "line=draw"; do
  ab open "$U&ov=normal&$q" >/dev/null; ab wait 2600 >/dev/null; ab eval "$TOSC" >/dev/null; ab wait 300 >/dev/null; T=$(ab eval "$TOP" | tr -d '"'); SC=$(ab eval "Math.ceil(document.querySelector('.sc .sc-b').getBoundingClientRect().top+scrollY)" | tr -d '"')
  out=""; for p in 0.3 0.6 0.9 1.0; do ab eval "scrollTo(0,$SC+($T-$SC)*$p);1" >/dev/null; ab wait 1100 >/dev/null; out="$out | p$p $(ab eval "$F")"; done; echo "[normal $q]$out"
done
# resize while arrived (C): path recomputed, state kept
ab open "$U&line=scroll&map=visible&at=overview" >/dev/null; ab wait 2400 >/dev/null; R1=$(ab eval "document.querySelector('.rx .nx__line').getAttribute('d').slice(0,40)"); ab set viewport 1440 900 >/dev/null; ab wait 800 >/dev/null; ab eval "$(echo 'scrollTo(0,document.querySelector("[data-ovr]").getBoundingClientRect().top+scrollY);1')" >/dev/null; ab wait 400 >/dev/null
echo "[resize 1920→1440] d before=$R1 after=$(ab eval "document.querySelector('.rx .nx__line').getAttribute('d').slice(0,40)") $(ab eval "$F") hOverflow=$(ab eval "document.documentElement.scrollWidth-innerWidth")"
ab set viewport $W $H >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 300)"
