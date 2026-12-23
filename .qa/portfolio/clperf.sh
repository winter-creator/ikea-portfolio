# clperf.sh [base] [path] — Closing first-entry cost on a cold browser (2026-12-23): frame intervals from the real wheel
# at Payment 24 through the drive and the 2800ms print (first entry), then the same after reverse + re-entry, and a
# second print from a fresh load at the same tab (warm GPU cache within the browser). Long frames > 50ms listed.
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3100}${2:-/}
LAST='(()=>{const r=document.querySelector(".pvq .pvp-railtrack");const n=Number(getComputedStyle(r).getPropertyValue("--n"))||1;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;return Math.ceil(top+(n-1)*L)+2})()'
REC='(()=>{window.__fr=[];let p=performance.now();const t0=p;const loop=t=>{window.__fr.push([Math.round(t-t0),Math.round((t-p)*10)/10]);p=t;if(t-t0<5500)requestAnimationFrame(loop)};requestAnimationFrame(loop);return 1})()'
SUM='(()=>{const f=window.__fr.slice(1);const d=f.map(x=>x[1]).sort((a,b)=>a-b);const q=p=>d[Math.min(d.length-1,Math.floor(d.length*p))];return JSON.stringify({frames:f.length,p50:q(.5),p95:q(.95),max:d[d.length-1],over33:d.filter(x=>x>33).length,over50:d.filter(x=>x>50).length,long:f.filter(x=>x[1]>50).map(x=>x[0]+"ms:"+x[1]),heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576*10)/10:null})})()'
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null
for run in cold warm; do
  ab open "$B" >/dev/null; ab wait 7000 >/dev/null
  ab eval "scrollTo(0,$LAST);1" >/dev/null; ab wait 2500 >/dev/null
  ab eval "$REC" >/dev/null; ab mouse move 120 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 6000 >/dev/null
  echo "$run first entry: $(ab eval "$SUM")"
  ab mouse wheel -900 >/dev/null; ab wait 100 >/dev/null; ab mouse wheel -900 >/dev/null; ab wait 2000 >/dev/null
  ab eval "$REC" >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 6000 >/dev/null
  echo "$run re-entry: $(ab eval "$SUM")"
done
echo "errors: $(ab errors 2>&1 | head -c 300)"
