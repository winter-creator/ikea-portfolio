# scfirst3.sh — Chrome trace of the cold first Showcase drive at 1536 x 730 (fresh browser profile = cold caches)
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
ab set media light no-preference >/dev/null; ab set viewport 1536 730 >/dev/null
ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
ab trace start >/dev/null
ab eval "window.__once=1;$(cat scfirst.js)" >/dev/null; await_res 40 | cut -c1-600
ab trace stop "$(pwd)/shots/scfirst-trace.json" >/dev/null
ls -la shots/scfirst-trace.json
