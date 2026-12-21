# r5p.sh [base] — Closing R5-D+ (R5-D with R3-5's plain slot) vs R5-D vs R3-5, same conditions.
# 1920×1080: four review states of D and D+ (value / thanks share out of the slot, slot ↔ paper geometry),
# zoom views of the final frame, played final; 1440×900 + 390×844; Reduced Motion; Payment → D+ flow.
# Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
OUT='(()=>{const c=document.querySelector(".cl");const F=c.querySelector(".r5__feed").getBoundingClientRect();const vis=e=>{const r=e.getBoundingClientRect();const o=Math.max(0,Math.min(r.bottom,F.bottom)-Math.max(r.top,F.top));return Math.round(o/r.height*100)/100};const P=c.querySelector(".r5__paper").getBoundingClientRect();const D=c.querySelector(".r5__device").getBoundingClientRect();const T=c.querySelector(".r5__tail").getBoundingClientRect();const th=c.querySelector("h2"),tr=th.getBoundingClientRect();const ov=[...c.querySelectorAll("*")].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length;return JSON.stringify({s:c.dataset.in+"/"+c.dataset.still,li:[...c.querySelectorAll("li")].map(vis),th:vis(th),slot:[D.x,D.y,D.width,D.height].map(Math.round),feedTop:Math.round(F.top),paper:[P.x,P.y,P.width,P.height].map(Math.round),end:Math.round(T.bottom+30),thanks:[tr.x,tr.y,tr.width,tr.height].map(Math.round),vh:innerHeight,text:/2025|리디자인|₩|원$/.test(c.innerText),ov})})()'
ab set media light no-preference >/dev/null
ab set viewport 1920 1080 >/dev/null
ab open "$B?v=r3r&at=end" >/dev/null; ab wait 1500 >/dev/null; ab screenshot "r5p-1920-r3r.png" >/dev/null
for v in r5d r5dp; do
  for a in before value thanks end; do
    ab open "$B?v=$v&at=$a" >/dev/null; ab wait 1500 >/dev/null
    echo "1920 $v $a: $(ab eval "$OUT")"; ab screenshot "r5p-1920-$v-$a.png" >/dev/null
  done
  for z in type edge slot; do ab open "$B?v=$v&zoom=$z" >/dev/null; ab wait 1500 >/dev/null; ab screenshot "r5p-zoom-$v-$z.png" >/dev/null; done
  ab open "$B?v=$v" >/dev/null; ab wait 1600 >/dev/null; ab screenshot "r5p-1920-$v-mid.png" >/dev/null
  ab wait 4500 >/dev/null; echo "1920 $v played: $(ab eval "$OUT")"
done
ab set viewport 1440 900 >/dev/null
for v in r5d r5dp; do ab open "$B?v=$v" >/dev/null; ab wait 6000 >/dev/null; echo "1440 $v: $(ab eval "$OUT")"; ab screenshot "r5p-1440-$v.png" >/dev/null; done
ab open "$B?v=r3r" >/dev/null; ab wait 4000 >/dev/null; ab screenshot "r5p-1440-r3r.png" >/dev/null
ab set viewport 390 844 >/dev/null
for v in r5d r5dp; do ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null; echo "390 $v: $(ab eval "$OUT")"; ab screenshot "r5p-390-$v.png" >/dev/null; done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
ab open "$B?v=r5dp" >/dev/null; ab wait 2500 >/dev/null; echo "reduce r5dp: $(ab eval "$OUT")"
ab set media light no-preference >/dev/null
ab open "$B?v=r5dp&flow=1" >/dev/null; ab wait 5000 >/dev/null
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop-innerHeight*0.7);1' >/dev/null; sleep 1; echo "flow 30%: $(ab eval 'document.querySelector(".cl").dataset.in')"
ab eval 'scrollTo(0,document.querySelector(".cl").offsetTop);1' >/dev/null; sleep 6; echo "flow arrived: $(ab eval "$OUT") y=$(ab eval 'scrollY+"/"+(document.documentElement.scrollHeight-innerHeight)')"; ab screenshot "r5p-flow-r5dp.png" >/dev/null
ab set viewport 1920 1080 >/dev/null; ab open "$B?v=r5dp&at=end" >/dev/null; ab wait 1500 >/dev/null; echo "bar: $(ab eval '(()=>{const n=document.querySelector(".cl-bar"),r=n.getBoundingClientRect(),p=n.querySelector("[aria-pressed=true]").getBoundingClientRect();return JSON.stringify({h:Math.round(r.height),l:Math.round(r.left),r:Math.round(r.right),sw:n.scrollWidth,cw:n.clientWidth,onIn:p.left>=r.left&&p.right<=r.right})})()')"; ab screenshot "r5p-1920-r5dp-end.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
