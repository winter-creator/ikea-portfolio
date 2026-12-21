cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
ab set media light reduced-motion >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/preview" >/dev/null; ab wait 5000 >/dev/null
echo "rm 1920"; ab eval "$(cat rm.js)" >/dev/null; await_res 60
ab set media light no-preference >/dev/null; ab set viewport 820 1000 >/dev/null; ab open "http://localhost:3000/proto/preview" >/dev/null; ab wait 5000 >/dev/null
echo "narrow 820"; ab eval "$(cat rm.js)" >/dev/null; await_res 60
