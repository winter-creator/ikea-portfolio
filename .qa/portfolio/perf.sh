# perf.sh [base] [W H] — one cold load (fresh QA browser per run.sh) + walk + idle on /proto/portfolio
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
B=${1:-http://localhost:3000}; W=${2:-1920}; H=${3:-1080}; P=${4:-/proto/portfolio}
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
ab open "$B$P" >/dev/null; ab wait 8000 >/dev/null
echo "== perf $B$P $W x $H"; ab eval "$(cat perf.js)" >/dev/null; await_res 700
echo "errors: $(ab errors 2>&1 | head -c 600)"; echo "console: $(ab console 2>&1 | grep -iE 'error|warn|hydrat|fail' | head -8)"
