# shipkey.sh [base] [path] — Payment delivery menu with REAL input (agent-browser click / press), at annotation 22 and 23
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
B=${1:-http://localhost:3100}; P=${2:-/}
ab set viewport 1920 1080 >/dev/null; ab open "$B$P" >/dev/null; ab wait 5000 >/dev/null
for k in 2 3; do
ab eval "(()=>{const s=document.querySelector('.pvq');const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+$k*L)+2);return n})()" >/dev/null; sleep 7
ab eval "(()=>{document.querySelectorAll('[data-qa-ship]').forEach(e=>e.removeAttribute('data-qa-ship'));const a=[...document.querySelector('.pvq').querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));const b=a.querySelector('.ikq-ship');b.setAttribute('data-qa-ship','');b.scrollIntoView({block:'nearest'});return 1})()" >/dev/null
ab click "[data-qa-ship]" >/dev/null; sleep 0.5
A='(()=>{const e=document.activeElement;return (e.getAttribute("role")||e.tagName)+":"+e.textContent.slice(0,12)})()'
echo "k$k open: $(ab eval "$A") menu=$(ab eval '!!document.querySelector(".pvq .ikq-menu")')"
ab press ArrowDown >/dev/null; sleep 0.2; echo "k$k down1: $(ab eval "$A")"
ab press ArrowDown >/dev/null; sleep 0.2; echo "k$k down2: $(ab eval "$A")"
ab press Enter >/dev/null; sleep 0.4; echo "k$k enter: $(ab eval "$A") val=$(ab eval '[...document.querySelectorAll(".pvq .ikq-row--ship .ikq-val")].map(e=>e.textContent).join("|")') menu=$(ab eval '!!document.querySelector(".pvq .ikq-menu:not([inert] *)")')"
done
