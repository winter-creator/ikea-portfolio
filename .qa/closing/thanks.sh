# thanks.sh [base] — feedback round 2 (H1 감사 / H2 계층 / H3 순차): final frames at 1920×1080, 1440×900, 390×844,
# H3 timeline frames (one entry, no scroll), Reduced Motion H3, Payment → H3 flow. Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
st(){ ab eval '(()=>{const c=document.querySelector(".cl");const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round)};const ov=[...document.querySelectorAll(".cl *")].filter(n=>{const b=n.getBoundingClientRect();return b.width&&(b.right>innerWidth+1||b.left<-1)&&!n.closest(".cl-route")}).length;const v=c.querySelector(".cl-t3__value");return JSON.stringify({s:c.className.split(" ")[1]+":"+c.dataset.in+"/"+c.dataset.still,thanks:r(c.querySelector("h2")),value:r(c.querySelector(".cl-t3__value,.cl-t2__sign p")),valueColor:v&&getComputedStyle(v).color,credit:r(c.querySelector(".cl-t__credit")),end:r(c.querySelector(".cl-h__end .cl-h__dot")),scrollY,maxY:document.documentElement.scrollHeight-innerHeight,ov})})()'; }
ab set media light no-preference >/dev/null
for vp in "1920 1080" "1440 900"; do set -- $vp; ab set viewport $1 $2 >/dev/null
  for v in t1 t2 t3; do ab open "$B?v=$v" >/dev/null; ab wait 5000 >/dev/null; echo "$1 $v: $(st)"; ab screenshot "$1-$v.png" >/dev/null; done
done
ab set viewport 1920 1080 >/dev/null; ab open "$B?v=t3" >/dev/null; ab wait 3000 >/dev/null
for t in 900 2200 2700; do ab eval '[...document.querySelectorAll(".cl-bar button")].at(-1).click();1' >/dev/null; sleep $(node -e "console.log($t/1000)"); ab screenshot "t3-at$t.png" >/dev/null; echo "t3 @$t: $(st)"; done
ab set viewport 390 844 >/dev/null
for v in t1 t2 t3; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "390 $v: $(st)"; ab screenshot --full "390-$v.png" >/dev/null; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
ab open "$B?v=t3" >/dev/null; ab wait 2500 >/dev/null; echo "reduce t3: $(st)"; ab screenshot "reduce-t3.png" >/dev/null
ab set media light no-preference >/dev/null
ab open "$B?v=t3&flow=1" >/dev/null; ab wait 5000 >/dev/null
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop);1' >/dev/null; sleep 4.5; echo "flow t3: $(st)"; ab screenshot "flow-t3.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
