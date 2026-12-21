# r5.sh [base] — Closing R5 (top → bottom receipt polish, A/B/C/D). 1920×1080: four review states with the share of
# each value line / the thanks already out of the slot, then zoom views (type / edge / slot) of the final frame;
# 1440×900 + 390×844 final frames, Reduced Motion, Payment → R5 flow. Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
OUT='(()=>{const c=document.querySelector(".cl");const F=c.querySelector(".r5__feed").getBoundingClientRect();const vis=e=>{const r=e.getBoundingClientRect();const o=Math.max(0,Math.min(r.bottom,F.bottom)-Math.max(r.top,F.top));return Math.round(o/r.height*100)/100};const P=c.querySelector(".r5__paper").getBoundingClientRect();const pos=e=>{const r=e.getBoundingClientRect();return [(r.top-P.top)/P.height,(r.bottom-P.top)/P.height].map(x=>Math.round(x*1000)/1000)};const th=c.querySelector("h2"),tr=th.getBoundingClientRect();const ov=[...c.querySelectorAll("*")].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!n.closest(".r5__device")}).length;return JSON.stringify({s:c.dataset.in+"/"+c.dataset.still,li:[...c.querySelectorAll("li")].map(vis),th:vis(th),thanks:[tr.x,tr.y,tr.width,tr.height].map(Math.round),fs:getComputedStyle(th).fontSize,paper:[P.x,P.y,P.width,P.height].map(Math.round),posLogo:pos(c.querySelector(".r5__logo")),posLi:[...c.querySelectorAll("li")].map(pos),posTh:pos(th),text:/2025|리디자인|₩|원$/.test(c.innerText),ov})})()'
ab set media light no-preference >/dev/null
ab set viewport 1920 1080 >/dev/null
for v in r5a r5b r5c r5d; do
  for a in before value thanks end; do
    ab open "$B?v=$v&at=$a" >/dev/null; ab wait 1500 >/dev/null
    echo "1920 $v $a: $(ab eval "$OUT")"; ab screenshot "r5-1920-$v-$a.png" >/dev/null
  done
  for z in type edge slot; do ab open "$B?v=$v&zoom=$z" >/dev/null; ab wait 1500 >/dev/null; ab screenshot "r5-zoom-$v-$z.png" >/dev/null; done
  ab open "$B?v=$v" >/dev/null; ab wait 6000 >/dev/null; echo "1920 $v played: $(ab eval "$OUT")"
done
ab set viewport 1440 900 >/dev/null
for v in r5a r5b r5c r5d; do ab open "$B?v=$v" >/dev/null; ab wait 6000 >/dev/null; echo "1440 $v: $(ab eval "$OUT")"; ab screenshot "r5-1440-$v.png" >/dev/null; done
ab set viewport 390 844 >/dev/null
for v in r5a r5b r5c r5d; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "390 $v: $(ab eval "$OUT")"; ab screenshot "r5-390-$v.png" >/dev/null; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
ab open "$B?v=r5d" >/dev/null; ab wait 2500 >/dev/null; echo "reduce r5d: $(ab eval "$OUT")"
ab set media light no-preference >/dev/null
ab open "$B?v=r5d&flow=1" >/dev/null; ab wait 5000 >/dev/null
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop-innerHeight*0.7);1' >/dev/null; sleep 1; echo "flow 30%: $(ab eval 'document.querySelector(".cl").dataset.in')"
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop);1' >/dev/null; sleep 6; echo "flow arrived: $(ab eval "$OUT") y=$(ab eval 'scrollY+"/"+(document.documentElement.scrollHeight-innerHeight)')"; ab screenshot "r5-flow-r5d.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
