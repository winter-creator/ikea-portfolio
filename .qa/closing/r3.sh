# r3.sh [base] — Closing R3 (white, "Thank you for your time."): final frames at 1920×1080 / 1440×900 / 390×844,
# entry frames at fixed times (every animation paused at currentTime = t), Reduced Motion, Payment → R3 flow,
# and the stage text (no project name / period). Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
V="r3f r3l r3s r3k r3r"
st(){ ab eval '(()=>{const c=document.querySelector(".cl");const h=c.querySelector(".r3__thanks");const b=h.getBoundingClientRect();const ov=[...c.querySelectorAll("*")].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!n.closest(".r3l__glow,.r3l__cord,.r3f__scene")}).length;return JSON.stringify({s:c.className.split(" ")[1]+":"+c.dataset.in+"/"+c.dataset.still,bg:getComputedStyle(c).backgroundColor,thanks:[b.x,b.y,b.width,b.height].map(Math.round),fs:getComputedStyle(h).fontSize,text:c.innerText.replace(/\s+/g," ").trim(),credit:/2025|리디자인/.test(c.innerText),ov})})()'; }
fr(){ ab eval "(()=>{document.getAnimations().forEach(x=>{x.pause();x.currentTime=$1});return 1})()" >/dev/null; }
ab set media light no-preference >/dev/null
ab set viewport 1920 1080 >/dev/null
for v in $V; do
  ab open "$B?v=$v" >/dev/null; ab wait 6000 >/dev/null; echo "1920 $v: $(st)"; ab screenshot "r3-1920-$v.png" >/dev/null
  ab eval '[...document.querySelectorAll(".cl-bar button")].at(-1).click();1' >/dev/null; sleep 0.4
  for t in 400 1000 1600 2200; do fr $t; ab screenshot "r3-$v-f$t.png" >/dev/null; done
done
ab set viewport 1440 900 >/dev/null
for v in $V; do ab open "$B?v=$v" >/dev/null; ab wait 5000 >/dev/null; echo "1440 $v: $(st)"; ab screenshot "r3-1440-$v.png" >/dev/null; done
ab set viewport 390 844 >/dev/null
for v in $V; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "390 $v: $(st)"; ab screenshot --full "r3-390-$v.png" >/dev/null; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
for v in r3l r3r; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "reduce $v: $(st)"; ab screenshot "r3-reduce-$v.png" >/dev/null; done
ab set media light no-preference >/dev/null
ab open "$B?v=r3s&flow=1" >/dev/null; ab wait 5000 >/dev/null
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop-innerHeight*0.7);1' >/dev/null; sleep 1; echo "flow 30%: $(ab eval 'document.querySelector(".cl").dataset.in')"
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop);1' >/dev/null; sleep 4; echo "flow arrived: $(st) y=$(ab eval 'scrollY+"/"+(document.documentElement.scrollHeight-innerHeight)')"; ab screenshot "r3-flow-r3s.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
