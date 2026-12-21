# scfirst2.sh — 1536 x 730 cold Showcase drive: plain vs pre-decoded Showcase images (hypothesis test), same browser
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
for pre in 0 1 0 1; do
  ab set media light no-preference >/dev/null; ab set viewport 1536 730 >/dev/null
  ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
  echo "== predecode=$pre"; ab eval "window.__predecode=$pre;$(cat scfirst.js)" >/dev/null; await_res 40 | cut -c1-420
done
