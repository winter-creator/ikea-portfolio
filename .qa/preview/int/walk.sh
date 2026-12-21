# walk.sh W H [path] — integrated Preview stage walk (forward to the end, then back to the top)
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
W=${1:-1920}; H=${2:-1080}; P=${3:-/proto/preview}
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000$P" >/dev/null; ab wait 5000 >/dev/null
echo "walk $W x $H $P"; ab eval "$(cat walk.js)" >/dev/null; await_res 120
