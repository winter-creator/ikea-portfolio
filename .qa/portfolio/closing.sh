# closing.sh [base] [path] — Section 09 Closing on the integrated portfolio (2026-12-23): R5-D+, timing B 2800ms,
# Payment 24 → Closing (useAutoClosing) inside the real 9-section scroll. Adapted from ../closing/r5t.sh (same recorder).
# 1) flow at 1920 / 1440×900 / 1536×730: REAL wheel at annotation 24, print times from the drive landing, bottom space.
# 2) one gesture + inertia, stale 23 → 24 inertia, reverse to 24, re-entry (no replay), cancel, keys, off-screen pause.
# 3) direct scroll arrival (?at=cl), low viewport 1280×600, Reduced Motion, 820, 390. Sequential, one browser (.qa/run.sh).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3100}${2:-/}
case "$B" in *\?*) J="&";; *) J="?";; esac
REC='(()=>{window.__f=[];window.__in=null;const root=document.querySelector(".cl-final");new MutationObserver(()=>{const s=document.querySelector(".cl-final .cl");if(s&&s.dataset.in==="true"&&window.__in==null)window.__in=performance.now()}).observe(root,{attributes:true,subtree:true,attributeFilter:["data-in"]});const loop=()=>{const s=document.querySelector(".cl-final .cl");const F=s&&s.querySelector(".r5__feed");if(F){const R=F.getBoundingClientRect();const vis=e=>{if(!e)return 0;const r=e.getBoundingClientRect();return Math.max(0,Math.min(r.bottom,R.bottom)-Math.max(r.top,R.top))/Math.max(1,r.height)};const li=s.querySelectorAll("li");window.__f.push([performance.now(),s.querySelector(".r5__paper").getBoundingClientRect().top-R.top,vis(li[1]),vis(li[0]),vis(s.querySelector("h2")),vis(s.querySelector(".r5__perf")),scrollY])}if(window.__f.length<4000)requestAnimationFrame(loop)};requestAnimationFrame(loop);return 1})()'
ANA='(t0)=>{const f=window.__f.filter(x=>x[0]>=t0);const p0=f[0][1],pe=f[f.length-1][1];const first=(fn)=>{const x=f.find(fn);return x?Math.round(x[0]-t0):null};let settle=null;for(let i=f.length-1;i>0;i--){if(Math.abs(f[i-1][1]-pe)>0.5){settle=Math.round(f[i][0]-t0);break}}const o={start:first(x=>Math.abs(x[1]-p0)>0.5),v2:first(x=>x[2]>=0.99),v1:first(x=>x[3]>=0.99),th0:first(x=>x[4]>0.01),th1:first(x=>x[4]>=0.99),perf:first(x=>x[5]>=0.99),settle};o.valuesAlone=o.th0-o.v1;o.thanksToEnd=o.settle-o.th1;o.final={paper:Math.round(pe),v:[f[f.length-1][2],f[f.length-1][3],f[f.length-1][4]].map(x=>Math.round(x*100)/100)};return JSON.stringify(o)}'
LAST='(()=>{const r=document.querySelector(".pvq .pvp-railtrack");const n=Number(getComputedStyle(r).getPropertyValue("--n"))||1;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;return Math.ceil(top+(n-1)*L)+2})()'
PREV='(()=>{const r=document.querySelector(".pvq .pvp-railtrack");const n=Number(getComputedStyle(r).getPropertyValue("--n"))||1;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;return Math.ceil(top+(n-2)*L)+2})()'
ST='(()=>{const c=document.querySelector(".cl-final .cl");const a=c.querySelector(".r5__paper").getAnimations()[0];const note=document.querySelector(".pvq .pv-note[data-on]");return JSON.stringify({y:Math.round(scrollY),max:document.documentElement.scrollHeight-innerHeight,clTop:Math.round(scrollY+c.getBoundingClientRect().top),in:c.dataset.in,vis:c.dataset.vis,auto:c.dataset.autoState,run:c.dataset.autoRun?JSON.parse(c.dataset.autoRun).dur:null,done:c.dataset.autoDone?JSON.parse(c.dataset.autoDone).ms:null,anim:a?a.playState+"@"+Math.round(a.currentTime):"none",note:note?.dataset.id??null,pay:document.querySelector(".pvq").dataset.autoState})})()'
INERT='(ms)=>new Promise(res=>{const s=performance.now();const id=setInterval(()=>{const t=performance.now()-s;if(t>ms){clearInterval(id);res(1);return}(document.elementFromPoint(120,innerHeight/2)||document.body).dispatchEvent(new WheelEvent("wheel",{deltaY:Math.max(1,80*Math.exp(-t/700)),bubbles:true,cancelable:true}))},30)})'
CL='document.querySelector(".cl-final .cl")'
DONE="JSON.parse($CL.dataset.autoDone).at"
GEO='(()=>{const c=document.querySelector(".cl-final .cl");const r=c.getBoundingClientRect();const p=c.querySelector(".r5__paper").getBoundingClientRect();const d=c.querySelector(".r5__device").getBoundingClientRect();const h=c.querySelector("h2").getBoundingClientRect();return JSON.stringify({vh:innerHeight,cl:[Math.round(r.top),Math.round(r.height)],slot:[Math.round(d.top),Math.round(d.width),Math.round(d.height)],paper:[Math.round(p.top),Math.round(p.width),Math.round(p.height)],thanks:Math.round(h.top),below:Math.round(document.documentElement.scrollHeight-scrollY-innerHeight),overX:document.documentElement.scrollWidth-innerWidth,font:getComputedStyle(c.querySelector("h2")).fontFamily.split(",")[0]})})()'
pay24(){ ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 1500 >/dev/null; }
ab set media light no-preference >/dev/null
for v in "1920 1080" "1440 900" "1536 730"; do set -- $v
  echo "== flow $1x$2: real wheel at annotation 24 (t0 = drive landing)"
  ab set viewport $1 $2 >/dev/null; ab open "$B" >/dev/null; ab wait 6000 >/dev/null
  pay24; ab eval "$REC" >/dev/null
  echo "at 24: $(ab eval "$ST")"
  ab mouse move 120 $(($2/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 5500 >/dev/null
  echo "drive=$(ab eval "$CL.dataset.autoRun") done=$(ab eval "$CL.dataset.autoDone") inAfterLand=$(ab eval "Math.round(window.__in-$DONE)")"
  echo "print: $(ab eval "($ANA)($DONE)")"
  echo "st: $(ab eval "$ST")"; echo "geo: $(ab eval "$GEO")"
  ab screenshot "shots/closing-$1-end.png" >/dev/null
done
ab set viewport 1920 1080 >/dev/null
echo "== one gesture: real wheel + 1.6s inertia at annotation 24"
ab open "$B" >/dev/null; ab wait 6000 >/dev/null; pay24
ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab eval "($INERT)(1600)" >/dev/null; ab wait 3000 >/dev/null
echo "gesture+inertia: $(ab eval "$ST")"
echo "== stale inertia: Payment 23 → 24 drive, its inertia must not reach Closing"
ab open "$B" >/dev/null; ab wait 6000 >/dev/null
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
echo "== cancel (wheel up mid-drive) + keyboard (ArrowDown, PageDown, Space)"
ab open "$B" >/dev/null; ab wait 6000 >/dev/null; pay24
ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 450 >/dev/null; ab mouse wheel -120 >/dev/null; ab wait 1500 >/dev/null
echo "cancel: $(ab eval "$ST")"
for k in ArrowDown PageDown Space; do
  ab open "$B" >/dev/null; ab wait 6000 >/dev/null; pay24; ab eval "document.activeElement&&document.activeElement.blur();1" >/dev/null
  ab press $k >/dev/null; ab wait 4500 >/dev/null; echo "key $k: $(ab eval "$ST")"
done
echo "== off-screen pause: leave ~600ms after landing, come back"
ab open "$B" >/dev/null; ab wait 6000 >/dev/null; pay24
ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null; ab eval "scrollTo(0,$PREV-1500);1" >/dev/null; ab wait 300 >/dev/null
A=$(ab eval "$ST"); ab wait 1500 >/dev/null; echo "away: $A -> 1.5s later $(ab eval "$ST")"
ab eval "scrollTo(0,document.documentElement.scrollHeight);1" >/dev/null; ab wait 4000 >/dev/null; echo "back: $(ab eval "$ST")"
echo "== direct arrival (?at=cl, no drive): print from data-in"
ab open "$B${J}at=cl" >/dev/null; ab wait 300 >/dev/null; ab eval "$REC" >/dev/null; ab wait 6000 >/dev/null
echo "direct: $(ab eval "($ANA)(window.__in)") st=$(ab eval "$ST")"
echo "== low viewport 1280x600 (section min-height 620)"
ab set viewport 1280 600 >/dev/null; ab open "$B" >/dev/null; ab wait 6000 >/dev/null; pay24
ab mouse move 120 300 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 4500 >/dev/null
echo "600: $(ab eval "$ST") geo=$(ab eval "$GEO")"
ab screenshot "shots/closing-1280x600.png" >/dev/null
echo "== Reduced Motion 1920"
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
ab open "$B" >/dev/null; ab wait 6000 >/dev/null; pay24; ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1500 >/dev/null
echo "reduce wheel: $(ab eval "$ST") still=$(ab eval "$CL.dataset.still")"
ab eval "scrollTo(0,document.documentElement.scrollHeight);1" >/dev/null; ab wait 600 >/dev/null; echo "reduce closing: $(ab eval "$ST") geo=$(ab eval "$GEO")"
ab set media light no-preference >/dev/null
for v in "820 1000" "390 844"; do set -- $v
  ab set viewport $1 $2 >/dev/null; ab open "$B" >/dev/null; ab wait 6000 >/dev/null
  ab eval "scrollTo(0,document.documentElement.scrollHeight);1" >/dev/null; ab wait 1000 >/dev/null
  echo "$1: $(ab eval "$ST") still=$(ab eval "$CL.dataset.still") geo=$(ab eval "$GEO")"
  ab screenshot "shots/closing-$1.png" >/dev/null
done
echo "errors: $(ab errors 2>&1 | head -c 400)"; echo "console: $(ab console 2>&1 | grep -iE "error|hydrat|warn" | head -5)"
