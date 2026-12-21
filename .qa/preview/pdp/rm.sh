# Reduced Motion: no push layer, guide end state per step, no running demo animation, lines drawn
ab(){ agent-browser "$@" 2>/dev/null; }
ab set viewport ${1:-1920} ${2:-1080} >/dev/null; ab set media light reduced-motion >/dev/null
ab open "http://localhost:3000/proto/preview/refinement?opt=pdp" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "$(cat rm.js)" >/dev/null
for i in $(seq 1 20); do sleep 2; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done
echo "rm $r"
ab set media light no-preference >/dev/null
