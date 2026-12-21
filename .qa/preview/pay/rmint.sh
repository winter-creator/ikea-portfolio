# rmint.sh [W H ...] — Payment Reduced Motion on /proto/portfolio, viewports one after another in the same browser
. ./lib.sh
set -- ${@:-1920 1080 1440 900 1536 730}
while [ $# -ge 2 ]; do
  ab set media light reduced-motion >/dev/null; ab set viewport $1 $2 >/dev/null
  ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
  echo "== rm $1 x $2"; ab eval "$(cat rmint.js)" >/dev/null; await_res 40
  shift 2
done
ab set media light no-preference >/dev/null
