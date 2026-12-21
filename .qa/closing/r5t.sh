# r5t.sh [base] — Closing R5-D+ print timing (A 2200 / B 2800 / C 3400 / 4000 baseline) and Payment 24 → Closing.
# Per-frame recorder (rAF): paper offset from the slot, visible share of value 2 / value 1 / thanks / perforation.
# 1) standalone: replay per timing, times from data-in.  2) flow: a REAL wheel (ab mouse wheel) at annotation 24,
# times from the drive's landing.  3) one gesture + inertia, stale inertia from the Payment drive, cancel, keyboard,
# reverse to 24 + re-entry (no replay), off-screen pause, bottom space.  4) Reduced Motion, 390.
# Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
REC='(()=>{window.__f=[];window.__in=null;const root=document.querySelector(".cl-root");new MutationObserver(()=>{const s=document.querySelector(".cl");if(s&&s.dataset.in==="true"&&window.__in==null)window.__in=performance.now()}).observe(root,{attributes:true,subtree:true,attributeFilter:["data-in"]});const loop=()=>{const s=document.querySelector(".cl");const F=s&&s.querySelector(".r5__feed");if(F){const R=F.getBoundingClientRect();const vis=e=>{if(!e)return 0;const r=e.getBoundingClientRect();return Math.max(0,Math.min(r.bottom,R.bottom)-Math.max(r.top,R.top))/Math.max(1,r.height)};const li=s.querySelectorAll("li");window.__f.push([performance.now(),s.querySelector(".r5__paper").getBoundingClientRect().top-R.top,vis(li[1]),vis(li[0]),vis(s.querySelector("h2")),vis(s.querySelector(".r5__perf")),scrollY])}if(window.__f.length<4000)requestAnimationFrame(loop)};requestAnimationFrame(loop);return 1})()'
# times (ms) from t0: start (paper moves), value2 / value1 fully out, thanks first / fully out, perforation out, settle
ANA='(t0)=>{const f=window.__f.filter(x=>x[0]>=t0);const p0=f[0][1],pe=f[f.length-1][1];const first=(fn)=>{const x=f.find(fn);return x?Math.round(x[0]-t0):null};let settle=null;for(let i=f.length-1;i>0;i--){if(Math.abs(f[i-1][1]-pe)>0.5){settle=Math.round(f[i][0]-t0);break}}const o={start:first(x=>Math.abs(x[1]-p0)>0.5),v2:first(x=>x[2]>=0.99),v1:first(x=>x[3]>=0.99),th0:first(x=>x[4]>0.01),th1:first(x=>x[4]>=0.99),perf:first(x=>x[5]>=0.99),settle};o.valuesAlone=o.th0-o.v1;o.thanksToEnd=o.settle-o.th1;o.final={paper:Math.round(pe),v:[f[f.length-1][2],f[f.length-1][3],f[f.length-1][4]].map(x=>Math.round(x*100)/100)};return JSON.stringify(o)}'
LAST='(()=>{const r=document.querySelector(".pvq .pvp-railtrack");const n=Number(getComputedStyle(r).getPropertyValue("--n"))||1;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;return Math.ceil(top+(n-1)*L)+2})()'
PREV='(()=>{const r=document.querySelector(".pvq .pvp-railtrack");const n=Number(getComputedStyle(r).getPropertyValue("--n"))||1;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;return Math.ceil(top+(n-2)*L)+2})()'
ST='(()=>{const c=document.querySelector(".cl");const a=c.querySelector(".r5__paper").getAnimations()[0];const note=document.querySelector(".pvq .pv-note[data-on]");return JSON.stringify({y:Math.round(scrollY),max:document.documentElement.scrollHeight-innerHeight,clTop:Math.round(scrollY+c.getBoundingClientRect().top),in:c.dataset.in,vis:c.dataset.vis,auto:c.dataset.autoState,run:c.dataset.autoRun?JSON.parse(c.dataset.autoRun).dur:null,done:c.dataset.autoDone?JSON.parse(c.dataset.autoDone).ms:null,anim:a?a.playState+"@"+Math.round(a.currentTime):"none",note:note?.dataset.id??null,pay:document.querySelector(".pvq").dataset.autoState})})()'
INERT='(ms)=>new Promise(res=>{const s=performance.now();const id=setInterval(()=>{const t=performance.now()-s;if(t>ms){clearInterval(id);res(1);return}(document.elementFromPoint(120,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:Math.max(1,80*Math.exp(-t/700)),bubbles:true,cancelable:true}))},30)})'
ab set media light no-preference >/dev/null
ab set viewport 1920 1080 >/dev/null
echo "== standalone (replay, t0 = data-in)"
for t in a b c base; do
  ab open "$B?v=r5dp&t=$t" >/dev/null; ab wait 6000 >/dev/null; ab eval "$REC" >/dev/null
  ab eval 'document.querySelectorAll(".cl-bar button").forEach(b=>b.textContent.trim()==="다시 재생"&&b.click());1' >/dev/null; ab wait 6000 >/dev/null
  echo "solo $t: $(ab eval "($ANA)(window.__in)")"
done
echo "== flow: real wheel at annotation 24 (t0 = drive landing)"
for t in a b c base; do
  ab open "$B?v=r5dp&t=$t&flow=1" >/dev/null; ab wait 4000 >/dev/null
  ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 1500 >/dev/null; ab eval "$REC" >/dev/null
  ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 7000 >/dev/null
  echo "flow $t: drive=$(ab eval 'document.querySelector(".cl").dataset.autoRun') done=$(ab eval 'document.querySelector(".cl").dataset.autoDone') inAfterLand=$(ab eval 'Math.round(window.__in-JSON.parse(document.querySelector(".cl").dataset.autoDone).at)')"
  echo "flow $t: $(ab eval "($ANA)(JSON.parse(document.querySelector('.cl').dataset.autoDone).at)") st=$(ab eval "$ST")"
  [ "$t" = b ] && ab screenshot "r5t-flow-b-end.png" >/dev/null
done
echo "== one gesture: real wheel + 1.6s inertia at annotation 24 (B)"
ab open "$B?v=r5dp&flow=1" >/dev/null; ab wait 4000 >/dev/null
ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 1500 >/dev/null
ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab eval "($INERT)(1600)" >/dev/null; ab wait 3000 >/dev/null
echo "gesture+inertia: $(ab eval "$ST")"
echo "== stale inertia: Payment 23 → 24 drive, its inertia must not reach Closing"
ab open "$B?v=r5dp&flow=1" >/dev/null; ab wait 4000 >/dev/null
ab eval "scrollTo(0,$PREV);1" >/dev/null; ab wait 1500 >/dev/null
ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab eval "($INERT)(2400)" >/dev/null; ab wait 1500 >/dev/null
echo "after 23→24 + inertia: last=$(ab eval "$LAST") $(ab eval "$ST")"
ab wait 600 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null
echo "new gesture: $(ab eval "$ST")"
echo "== reverse to 24 (native wheel up), re-entry (no replay)"
ab wait 4000 >/dev/null; echo "printed: $(ab eval "$ST")"
ab mouse wheel -900 >/dev/null; ab wait 100 >/dev/null; echo "mid: $(ab eval "$ST")"; ab mouse wheel -900 >/dev/null; ab wait 1500 >/dev/null
echo "back up: last=$(ab eval "$LAST") $(ab eval "$ST")"
ab wait 600 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null
echo "re-entry: $(ab eval "$ST")"
echo "== cancel (wheel up mid-drive) + keyboard"
ab open "$B?v=r5dp&flow=1" >/dev/null; ab wait 4000 >/dev/null
ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 1500 >/dev/null
ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 450 >/dev/null; ab mouse wheel -120 >/dev/null; ab wait 1500 >/dev/null
echo "cancel: $(ab eval "$ST")"
ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 1500 >/dev/null; ab press ArrowDown >/dev/null; ab wait 1800 >/dev/null
echo "key ArrowDown: $(ab eval "$ST")"
echo "== off-screen pause: leave 500ms after landing, come back"
ab open "$B?v=r5dp&t=c&flow=1" >/dev/null; ab wait 4000 >/dev/null
ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 1500 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null; ab eval "scrollTo(0,$PREV-1500);1" >/dev/null; ab wait 300 >/dev/null
A=$(ab eval "$ST"); ab wait 1500 >/dev/null; echo "away: $A -> 1.5s later $(ab eval "$ST")"
ab eval "scrollTo(0,document.documentElement.scrollHeight);1" >/dev/null; ab wait 4500 >/dev/null; echo "back: $(ab eval "$ST")"
ab screenshot "r5t-flow-c-return.png" >/dev/null
echo "== Reduced Motion (flow) + 390"
ab set media light reduced-motion >/dev/null
ab open "$B?v=r5dp&flow=1" >/dev/null; ab wait 4000 >/dev/null
ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 800 >/dev/null; ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1500 >/dev/null
echo "reduce wheel: $(ab eval "$ST") still=$(ab eval 'document.querySelector(".cl").dataset.still')"
ab eval "scrollTo(0,document.documentElement.scrollHeight);1" >/dev/null; ab wait 500 >/dev/null; echo "reduce closing: $(ab eval "$ST")"
ab set media light no-preference >/dev/null
ab set viewport 390 844 >/dev/null
ab open "$B?v=r5dp&flow=1" >/dev/null; ab wait 4000 >/dev/null
ab eval "scrollTo(0,document.documentElement.scrollHeight);1" >/dev/null; ab wait 800 >/dev/null
echo "390: $(ab eval "$ST") still=$(ab eval 'document.querySelector(".cl").dataset.still')"
ab screenshot "r5t-390-flow.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 400)"
