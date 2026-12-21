# shots.sh [base] — Section 09 Closing exploration (/proto/closing): every variant at 1920×1080 and 1440×900 (final frame
# after the reveal + one mid-reveal frame at 1920), 390×844 (≤ 900px still), Reduced Motion, and the Payment → Closing
# flow. Sequential, one browser (run via .qa/run.sh). PNGs land in .qa/closing/ (gitignored).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
V="a b c d e h"
state(){ ab eval '(()=>{const s=[...document.querySelectorAll(".cl")].map(c=>c.className.split(" ")[1]+":"+c.dataset.in+"/"+c.dataset.still);const o=[...document.querySelectorAll(".cl *")].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!n.closest(".cl-route,.cl-b__fig")}).length;return JSON.stringify({s,overflowX:o,docW:document.documentElement.scrollWidth,vw:innerWidth})})()'; }
ab set media light no-preference >/dev/null
ab set viewport 1920 1080 >/dev/null; ab open "$B?v=h" >/dev/null; ab wait 6000 >/dev/null
for vp in "1920 1080" "1440 900"; do
  set -- $vp; ab set viewport $1 $2 >/dev/null
  for v in $V; do
    ab open "$B?v=$v" >/dev/null; ab wait 1200 >/dev/null
    [ "$1" = 1920 ] && { ab screenshot "mid-$v.png" >/dev/null; }
    sleep 3; echo "$1 $v: $(state)"; ab screenshot "$1-$v.png" >/dev/null
  done
done
ab set viewport 390 844 >/dev/null
for v in $V; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "390 $v: $(state)"; ab screenshot --full "390-$v.png" >/dev/null; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
for v in c h; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "rm: $(ab eval 'matchMedia("(prefers-reduced-motion: reduce)").matches')"; ab wait 10 >/dev/null; echo "reduce $v: $(state)"; ab screenshot "reduce-$v.png" >/dev/null; done
ab set media light no-preference >/dev/null
# flow: confirmed Payment part, then Closing; before it is in view the closing stays hidden (data-in=false)
ab open "$B?v=h&flow=1" >/dev/null; ab wait 5000 >/dev/null
echo "flow top: $(state)"
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop-innerHeight*0.7);1' >/dev/null; sleep 1; echo "flow 30% in: $(state)"
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop);1' >/dev/null; sleep 3; echo "flow arrived: $(state)"; ab screenshot "flow-h.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
