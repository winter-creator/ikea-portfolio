# catplp.sh [W H ...] — Category → PLP hand-off timeline at each viewport, one after another in the same browser
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
set -- ${@:-1920 1080 1440 900 1536 730}
while [ $# -ge 2 ]; do
  ab set media light no-preference >/dev/null
  ab set viewport $1 $2 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 6000 >/dev/null
  echo "== catplp $1 x $2"; ab eval "$(cat catplp.js)" >/dev/null; await_res 30
  shift 2
done
