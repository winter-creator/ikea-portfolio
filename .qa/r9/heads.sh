# heads.sh W H — screenshot each Preview part head on /proto/portfolio
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9
ab set media light no-preference >/dev/null; ab set viewport $1 $2 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 7000 >/dev/null
i=0; for S in ".pv-final > section:nth-of-type(1)" ".pvc" ".pvl" ".pvd" ".pvq"; do i=$((i+1)); ab eval "(function(){var h=document.querySelector('$S').querySelector('.pva-head,.pvs-head');var r=h.getBoundingClientRect();scrollTo(0,Math.round(scrollY+r.top+r.height/2-innerHeight/2));return 1})()" >/dev/null; sleep 1.2; ab screenshot "$(pwd)/shots/head-$1-$i.png" >/dev/null; done; echo ok
