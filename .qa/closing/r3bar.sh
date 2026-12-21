# r3bar.sh [base] — at 390×844 the review bar scrolls the pressed R3 button into view.
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3000}/proto/closing
ab set viewport 390 844 >/dev/null
for v in r3f r3r a; do
  ab open "$B?v=$v" >/dev/null; ab wait 2500 >/dev/null
  echo "$v: $(ab eval '(()=>{const n=document.querySelector(".cl-bar"),b=n.querySelector("[aria-pressed=true]").getBoundingClientRect();return JSON.stringify({sl:Math.round(n.scrollLeft),btn:[Math.round(b.left),Math.round(b.right)],vw:innerWidth,sy:scrollY})})()')"
done
ab screenshot r3bar-390-r3r.png >/dev/null
