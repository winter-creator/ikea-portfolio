# r4pos.sh [base] — content positions on each R4 sheet (fraction of paper height, final frame) to set the feed stops.
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
ab set viewport 1920 1080 >/dev/null
for v in r4a r4b r4c; do
  ab open "$B?v=$v&at=end" >/dev/null; ab wait 1500 >/dev/null
  echo "$v: $(ab eval '(()=>{const c=document.querySelector(".cl"),p=c.querySelector("[class*=__paper]").getBoundingClientRect();const f=e=>{const r=e.getBoundingClientRect();return [(r.top-p.top)/p.height,(r.bottom-p.top)/p.height].map(x=>Math.round(x*1000)/1000)};return JSON.stringify({h:Math.round(p.height),logo:f(c.querySelector("img")),li:[...c.querySelectorAll("li")].map(f),th:f(c.querySelector("h2"))})})()')"
done
