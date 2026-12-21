W=$1; H=$2; Q=$3
ab(){ agent-browser --session pl15$W "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pdp&$Q" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "$(cat l15.js)" >/dev/null
for i in $(seq 1 30); do sleep 2; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done
echo "$W x $H $Q $r"
