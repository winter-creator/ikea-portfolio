# scfirst.sh [W H ...] — first vs warm Showcase drive diagnostics, viewports one after another in the same browser
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
set -- ${@:-1536 730 1920 1080 1440 900}
while [ $# -ge 2 ]; do
  ab set media light no-preference >/dev/null; ab set viewport $1 $2 >/dev/null
  ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
  echo "== scfirst $1 x $2"; ab eval "$(cat scfirst.js)" >/dev/null; await_res 40
  shift 2
done
