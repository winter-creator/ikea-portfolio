# walk.sh W H — 8-section portfolio walk (top → end → top), then console errors
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
W=${1:-1920}; H=${2:-1080}
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
echo "walk $W x $H"; ab eval "$(cat walk.js)" >/dev/null; await_res 400
echo "errors: $(ab errors 2>&1 | head -c 600)"; echo "console: $(ab console 2>&1 | grep -iE 'error|hydrat|warn' | head -8)"
