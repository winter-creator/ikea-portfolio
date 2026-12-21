# args: W H opt positions...
W=$1; H=$2; O=$3; shift 3
ab(){ agent-browser --session pq "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=$O" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
for f in "$@"; do ab eval "(()=>{const t=document.querySelector('.pvb-track,.pvc-track,.pva');const top=t.getBoundingClientRect().top+scrollY;const span=t.offsetHeight-innerHeight;scrollTo(0,top+span*$f)})()" >/dev/null; ab wait 2300 >/dev/null; ab screenshot $O-$W-$f.png >/dev/null; done
ab errors | head -3
