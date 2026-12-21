# ovtrace.sh [base] [tag] — Chrome trace of Showcase → Overview: first entry (cold page) and re-entry (back to Showcase, then in again)
cd "$(dirname "$0")/../../preview/pay" && . ./lib.sh; cd ../../portfolio/ovtrace
B=${1:-http://localhost:3100}; T=${2:-before}; O="$(pwd)/out"; mkdir -p "$O"
g(){ ab eval "window.__dir=$1;1" >/dev/null; ab eval "$(cat gesture.js)" >/dev/null; local r; for i in $(seq 1 40); do sleep 0.5; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done; echo "$r"; }
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null
for run in 1 2 3; do
  ab open "about:blank" >/dev/null; ab open "$B/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null; ab eval "scrollTo(0,0);1" >/dev/null; sleep 1.5
  echo "== run $run"
  echo "cover drive: $(g 40)"; echo "showcase drive: $(g 40)"
  [ $run = 1 ] && ab trace start >/dev/null
  echo "overview FIRST: $(g 40)"; sleep 1
  [ $run = 1 ] && ab trace stop "$O/$T-first.json" >/dev/null
  echo "back to showcase: $(g -40)"; sleep 1
  [ $run = 1 ] && ab trace start >/dev/null
  echo "overview RE-ENTRY: $(g 40)"; sleep 1
  [ $run = 1 ] && ab trace stop "$O/$T-reentry.json" >/dev/null
done
ls -la "$O"
