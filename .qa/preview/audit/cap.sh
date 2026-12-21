# cap.sh TAG — capture each part's live screen (demo paused, lines hidden) at inner scroll positions; then compose vs Figma
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../audit
TAG=${1:-now}; mkdir -p shots
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000${CAP_PATH:-/proto/preview}" >/dev/null; ab wait 4000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
for P in "main:.pva:not(.pvc):not(.pvl):not(.pvd):not(.pvq)" "cat:.pvc" "plp:.pvl" "pdp:.pvd" "pay:.pvq"; do
  K=${P%%:*}; S=${P#*:}
  ab eval "(async()=>{const sec=document.querySelector('$S');const r=sec.querySelector('.pvp-railtrack');scrollTo(0,Math.ceil(scrollY+r.getBoundingClientRect().top)+2);})();1" >/dev/null
  sleep 3.2
  ab eval "(()=>{const sec=document.querySelector('$S');const app=[...sec.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));for(const e of ['pv:user','ikc:user'])app.dispatchEvent(new CustomEvent(e,{bubbles:true}));window.__app=app;document.querySelectorAll('svg.pvp-lines,.pvp-ov').forEach(x=>x.style.visibility='hidden');app.removeAttribute('data-g');app.querySelectorAll('[data-g]').forEach(x=>x.removeAttribute('data-g'));const sc=[...app.querySelectorAll('*')].filter(e=>!e.closest('[inert]')&&e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.clientHeight>500)[0];window.__sc=sc;window.__max=sc?sc.scrollHeight-sc.clientHeight:0;window.__rect=JSON.stringify(app.querySelector('.ika-screen').getBoundingClientRect())})();1" >/dev/null
  sleep 0.5
  R=$(ab eval 'window.__rect' | tr -d '"\\'); MAX=$(ab eval 'window.__max'); echo "$K max=$MAX rect=$R" >> shots/cap-$TAG.txt
  for F in 0 0.5 1; do
    ab eval "window.__sc&&(window.__sc.scrollTop=Math.round(window.__max*$F));window.__app.dispatchEvent(new CustomEvent('pv:user',{bubbles:true}));window.__st=window.__sc?window.__sc.scrollTop:0;1" >/dev/null; sleep 0.5
    ab screenshot shots/$K-$TAG-$F.png >/dev/null; echo "$K $F st=$ST" >> shots/cap-$TAG.txt
  done
done
cat shots/cap-$TAG.txt
