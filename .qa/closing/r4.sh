# r4.sh [base] — Closing R4 Receipt refinement (A Photoreal / B Editorial / C Sculptural + R3-5 baseline).
# Per variant at 1920×1080: review states ?at=before|value|thanks|end (animations paused at that time) with the share of
# each value line and of the thanks already out of the slot (overlap with the feed window), then final frames at
# 1440×900 and 390×844, Reduced Motion, and the Payment → R4 flow. Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
OUT='(()=>{const c=document.querySelector(".cl");const f=c.querySelector("[class$=__feed]");const F=f?f.getBoundingClientRect():null;const vis=e=>{const r=e.getBoundingClientRect();if(!F)return 1;const o=Math.max(0,Math.min(r.bottom,F.bottom)-Math.max(r.top,F.top));return Math.round(o/r.height*100)/100};const li=[...c.querySelectorAll("li")].map(vis);const th=c.querySelector("h2");const tr=th.getBoundingClientRect();const p=c.querySelector("[class*=__paper]").getBoundingClientRect();const ov=[...c.querySelectorAll("*")].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length;return JSON.stringify({s:c.dataset.in+"/"+c.dataset.still,li,th:vis(th),thanks:[tr.x,tr.y,tr.width,tr.height].map(Math.round),fs:getComputedStyle(th).fontSize,paper:[p.x,p.y,p.width,p.height].map(Math.round),text:/2025|리디자인|₩|원$/.test(c.innerText),ov})})()'
ab set media light no-preference >/dev/null
ab set viewport 1920 1080 >/dev/null
for v in r4a r4b r4c r3r; do
  for a in before value thanks end; do
    ab open "$B?v=$v&at=$a" >/dev/null; ab wait 1500 >/dev/null
    echo "1920 $v $a: $(ab eval "$OUT")"; ab screenshot "r4-1920-$v-$a.png" >/dev/null
  done
  ab open "$B?v=$v" >/dev/null; ab wait 6000 >/dev/null; echo "1920 $v played: $(ab eval "$OUT")"
done
ab set viewport 1440 900 >/dev/null
for v in r4a r4b r4c; do ab open "$B?v=$v" >/dev/null; ab wait 6000 >/dev/null; echo "1440 $v: $(ab eval "$OUT")"; ab screenshot "r4-1440-$v.png" >/dev/null; done
ab set viewport 390 844 >/dev/null
for v in r4a r4b r4c; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "390 $v: $(ab eval "$OUT")"; ab screenshot "r4-390-$v.png" >/dev/null; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
ab open "$B?v=r4b" >/dev/null; ab wait 2500 >/dev/null; echo "reduce r4b: $(ab eval "$OUT")"
ab set media light no-preference >/dev/null
ab open "$B?v=r4a&flow=1" >/dev/null; ab wait 5000 >/dev/null
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop-innerHeight*0.7);1' >/dev/null; sleep 1; echo "flow 30%: $(ab eval 'document.querySelector(".cl").dataset.in')"
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop);1' >/dev/null; sleep 6; echo "flow arrived: $(ab eval "$OUT") y=$(ab eval 'scrollY+"/"+(document.documentElement.scrollHeight-innerHeight)')"; ab screenshot "r4-flow-r4a.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
