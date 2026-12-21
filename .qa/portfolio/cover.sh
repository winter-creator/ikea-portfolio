cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio; mkdir -p shots
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
for Y in 0 1339 2420; do ab eval "scrollTo(0,$Y);1" >/dev/null; sleep 1.5; ab screenshot "$(pwd)/shots/cover-$Y.png" >/dev/null; done; echo ok
