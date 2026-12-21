# heads.sh [W H ...] — Part Head body check + Category / PDP head shots, viewports in sequence (same browser)
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
set -- ${@:-1920 1080 1440 900 1536 730 820 1000}
while [ $# -ge 2 ]; do
  ab set media light no-preference >/dev/null; ab set viewport $1 $2 >/dev/null
  ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
  echo "== heads $1 x $2"; ab eval "$(cat heads.js)" >/dev/null; await_res 30
  for p in pvc pvd; do
    ab eval "document.querySelector('.$p .pva-head').scrollIntoView({block:'center'});1" >/dev/null; ab wait 700 >/dev/null
    ab screenshot "$(pwd)/shots/head-$p-$1.png" >/dev/null
  done
  shift 2
done
