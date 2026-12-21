# r5m.sh [base] — R5 at 390×844: device / paper inside the viewport.
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
ab set viewport 390 844 >/dev/null
for v in r5a r5b r5c r5d; do ab open "${1:-http://localhost:3000}/proto/closing?v=$v" >/dev/null; ab wait 2000 >/dev/null
  echo "$v: $(ab eval '(()=>{const c=document.querySelector(".cl");const ov=[...c.querySelectorAll("*")].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).map(n=>n.className.baseVal??n.className);const d=c.querySelector(".r5__device").getBoundingClientRect(),p=c.querySelector(".r5__paper").getBoundingClientRect();return JSON.stringify({dev:[d.left,d.right].map(Math.round),paper:[p.left,p.right].map(Math.round),ov})})()')"
  ab screenshot "r5-390-$v.png" >/dev/null; done
