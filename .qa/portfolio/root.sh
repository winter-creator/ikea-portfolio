# root.sh [base] — root.js on / and /proto/portfolio at 1920, then / at 1440, 1536×730, 820 (overflow / static)
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
B=${1:-http://localhost:3100}
ab set media light no-preference >/dev/null
for v in "1920 1080 /" "1920 1080 /proto/portfolio" "1440 900 /" "1536 730 /" "820 1000 /" "390 844 /"; do set -- $v
  ab set viewport $1 $2 >/dev/null; ab open "$B$3" >/dev/null; ab wait 6000 >/dev/null
  echo "== root $1x$2 $3"; ab eval "$(cat root.js)" >/dev/null; await_res 40
done
echo "errors: $(ab errors 2>&1 | head -c 600)"; echo "console: $(ab console 2>&1 | grep -iE 'error|warn|hydrat|fail' | head -8)"
