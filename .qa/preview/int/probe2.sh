cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
ab set viewport ${1:-1920} ${2:-1080} >/dev/null; ab open "http://localhost:3000/proto/preview" >/dev/null; ab wait 5000 >/dev/null
ab eval "$(cat probe2.js)" >/dev/null; await_res 60
