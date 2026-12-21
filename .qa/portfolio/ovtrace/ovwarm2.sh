# ovwarm.sh [base] [mode] — fresh browser (one run per run.sh): optional warm-up paint, then Cover → Showcase → Overview first entry; RAF gaps > 50ms
cd "$(dirname "$0")/../../preview/pay" && . ./lib.sh; cd ../../portfolio/ovtrace
B=${1:-http://localhost:3100}; M=${2:-none}
g(){ ab eval "window.__dir=$1;1" >/dev/null; ab eval "$(cat gesture.js)" >/dev/null; local r; for i in $(seq 1 40); do sleep 0.5; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done; echo "$r"; }
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null
ab open "$B/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null; ab eval "scrollTo(0,0);1" >/dev/null; sleep 1
ab eval "window.__warm='$M';1" >/dev/null; ab eval "$(cat ${3:-warm.js})" >/dev/null; sleep 1.5; echo "warm: $(ab eval 'window.__res')"
echo "cover: $(g 40)"; echo "showcase: $(g 40)"; echo "overview FIRST: $(g 40)"; sleep 3.5
echo "back: $(g -40)"; sleep 3.5; echo "back2: $(g -40)"; sleep 3.5; echo "overview RE-ENTRY: $(g 40)"
