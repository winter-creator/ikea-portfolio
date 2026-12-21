# usage: shot.sh W H query sel out  — scrolls the section (sel) top to 0 and saves a screenshot
W=$1; H=$2; Q=$3; SEL=$4; OUT=$5
ab(){ agent-browser --session pr3 "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?$Q" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "scrollTo(0, Math.ceil(scrollY+document.querySelector('$SEL').getBoundingClientRect().top));1" >/dev/null
ab wait 1500 >/dev/null
ab screenshot "$OUT" >/dev/null; echo "$OUT"
