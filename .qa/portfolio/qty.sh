# qty.sh [base] [path] — Payment quantity simulation with REAL clicks (+ ×2, − ×1): count, totals, max/min guard, no network
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
B=${1:-http://localhost:3100}; P=${2:-/}
ab set viewport 1920 1080 >/dev/null; ab open "$B$P" >/dev/null; ab wait 5000 >/dev/null
ab eval "(()=>{const s=document.querySelector('.pvq');const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);scrollTo(0,Math.ceil(top)+2);return n})()" >/dev/null; sleep 7
ab eval "(()=>{window.__net=performance.getEntriesByType('resource').length;const a=[...document.querySelector('.pvq').querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));const g=a.querySelector('.ikq-step');g.scrollIntoView({block:'nearest'});g.querySelector('[aria-label=\"수량 늘리기\"]').setAttribute('data-qa-plus','');g.querySelector('[aria-label=\"수량 줄이기\"]').setAttribute('data-qa-minus','');window.__a=a;return 1})()" >/dev/null
S='(()=>{const a=window.__a,t=s=>(a.querySelector(s)||{}).textContent;return JSON.stringify({qty:t(".ikq-step span"),item:t(".ikq-total")?.replace(/\s+/g," "),order:t(".ikq-sum__total")?.replace(/\s+/g," "),minusDisabled:a.querySelector("[data-qa-minus]").disabled})})()'
echo "start: $(ab eval "$S")"
ab click "[data-qa-plus]" >/dev/null; sleep 0.4; echo "plus1: $(ab eval "$S")"
ab click "[data-qa-plus]" >/dev/null; sleep 0.4; echo "plus2: $(ab eval "$S")"
ab click "[data-qa-minus]" >/dev/null; sleep 0.4; echo "minus1: $(ab eval "$S")"
echo "new requests during clicks: $(ab eval 'performance.getEntriesByType("resource").slice(window.__net).map(e=>e.name.split("/").pop()).join(",")||"none"')"
echo "errors: $(ab errors 2>&1 | head -c 300)"
