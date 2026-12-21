# usecmp.sh [base] — use.js delivery-menu result on /proto/preview, /proto/portfolio and / (same browser, sequential)
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../int
B=${1:-http://localhost:3100}
for p in /proto/preview /proto/portfolio /; do ab set viewport 1920 1080 >/dev/null; ab open "$B$p" >/dev/null; ab wait 5000 >/dev/null
 echo "== $p"; ab eval "$(cat use.js)" >/dev/null; await_res 60 | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s).ship;console.log(JSON.stringify({focus:o.focus,afterDown:String(o.afterDown).slice(0,30),val:o.val,focusBack:o.focusBack,closedAfterPick:o.closedAfterPick,esc:o.closedByEsc}))})'; done
