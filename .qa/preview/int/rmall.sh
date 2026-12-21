# rmall.sh [W H ...] — Reduced Motion on every rail part of /proto/portfolio, viewports in sequence (same browser)
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
set -- ${@:-1920 1080 1536 730}
while [ $# -ge 2 ]; do
  ab set media light reduced-motion >/dev/null; ab set viewport $1 $2 >/dev/null
  ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
  echo "== rmall $1 x $2"; ab eval "$(cat rmall.js)" >/dev/null; await_res 120
  shift 2
done
ab set media light no-preference >/dev/null
