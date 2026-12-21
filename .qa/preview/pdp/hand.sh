# hand-over on step 15 (P7 + pin): a visitor's own scroll inside the device → demo off, line follows P7; resume after 3 s
W=${1:-1920}; H=${2:-1080}
ab(){ agent-browser "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pdp" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "$(cat hand.js)" >/dev/null
for i in $(seq 1 20); do sleep 2; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done
echo "hand $W x $H $r"
