# shots.sh W H PATH TAG [media] — screenshot each Preview part head + mid (viewport shots, sequential)
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
W=$1; H=$2; P=$3; T=$4; M=${5:-no-preference}
ab set media light $M >/dev/null; ab set viewport $W $H >/dev/null; ab open "http://localhost:3000$P" >/dev/null; ab wait 5000 >/dev/null
for S in "main:section.pvs,section.pva:not(.pvc):not(.pvl):not(.pvd):not(.pvq)" "cat:.pvc" "plp:.pvl" "pdp:.pvd" "pay:.pvq"; do K=${S%%:*}; Q=${S#*:}
 for f in 0 0.45; do ab eval "(()=>{const s=document.querySelector('$Q');scrollTo(0,Math.round(scrollY+s.getBoundingClientRect().top+s.offsetHeight*$f))})();1" >/dev/null; sleep 1.2; ab screenshot "$(pwd)/shots/$T-$K-$f.png" >/dev/null; done; done
ab set media light no-preference >/dev/null; echo done
