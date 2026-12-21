cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9
W=${1:-1920}; H=${2:-1080}
ab set media light ${3:-no-preference} >/dev/null; ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=ur" >/dev/null; ab wait 7000 >/dev/null
echo "us $W x $H ${3:-}"; ab eval "$(cat us.js)" >/dev/null; await_res 60
echo "errors: $(ab errors 2>&1 | head -c 300)"
