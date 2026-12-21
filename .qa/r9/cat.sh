cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 7000 >/dev/null
ab eval "$(cat cat.js)" >/dev/null; await_res 60; echo "errors: $(ab errors 2>&1 | head -c 300)"
