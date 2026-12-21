# run.sh W H query script
W=$1; H=$2; Q=$3; JS=$4
ab(){ agent-browser --session pr3 "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?$Q" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "$(cat $JS)" >/dev/null
for i in $(seq 1 60); do sleep 2; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done
echo "$W x $H $Q"; echo "$r"
