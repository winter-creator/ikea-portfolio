# cap.sh — capture Live Device states on /proto/portfolio into editable HTML (for html_to_figma)
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../figma-sync
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 7000 >/dev/null
ab eval "$(cat ser.js)"
GO="$(cat ../r9/go.js)"
app='(s)=>[...document.querySelector(s).querySelectorAll(".ika")].find(a=>!a.closest("[inert]")&&!a.parentElement.closest(".ika"))'
cap(){ # name sel stage waitExpr
  ab eval "window.__go=['$2',$3];$GO" >/dev/null; await_res 20 >/dev/null
  ab eval "window.__res=null;(async()=>{const A=$app;const a=A('$2');const sl=m=>new Promise(r=>setTimeout(r,m));for(let i=0;i<600&&!($4);i++)await sl(15);await sl(450);window.__res=JSON.stringify(window.__cap('$1',a))})();1" >/dev/null; await_res 30
}
cap "Main home · 01 hero" ".pv-final > section:nth-of-type(1)" 0 "true"
# 09: the demo starts on a drive landing (pvp:land), so arrive with real gestures: Main home end → Category head → 09
ab eval "window.__res=null;(async()=>{const sl=m=>new Promise(r=>setTimeout(r,m));const t=document.querySelector('.pv-final > section').querySelector('.pvp-railtrack');const n=+getComputedStyle(t).getPropertyValue('--n');const top=Math.ceil(scrollY+t.getBoundingClientRect().top);const L=(t.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+(n-1)*L)+2);await sl(2500);const w=async()=>{for(let i=0;i<12;i++){const e=new WheelEvent('wheel',{deltaY:40,cancelable:true,bubbles:true});dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,40);await sl(16)}};await w();await sl(3500);await w();const A=$app;const a=A('.pvc');for(let i=0;i<600&&!a.querySelector('.ikc-pill[data-open]');i++)await sl(15);await sl(700);window.__res=JSON.stringify(window.__cap('Category · 09 product wheel (card open)',a))})();1" >/dev/null; await_res 40
cap "Category · 10 product-tab images" ".pvc" 1 "a.querySelector('.ikc-tab[aria-selected=true]')?.textContent==='제품'&&!a.querySelector('.ikc-pill[data-open]')"
cap "Category · 11 room cards" ".pvc" 2 "a.querySelector('.ikc-tab[aria-selected=true]')?.textContent==='공간별 쇼핑'"
cap "PLP · 12 subcategory strip" ".pvl" 0 "true"
cap "PDP · 15 order 1" ".pvd" 0 "a.getAttribute('data-g')==='o1'"
cap "PDP · 15 order 3" ".pvd" 0 "a.getAttribute('data-g')==='o3'&&Math.abs(a.querySelector('.ika-scroll').scrollTop-877)<1"
cap "PDP · 15 order 4" ".pvd" 0 "a.getAttribute('data-g')==='o4'&&a.querySelector('.ika-scroll').scrollTop>1100"
cap "Payment · 20 fields" ".pvq" 0 "a.getAttribute('data-g')==='fields'"
cap "Payment · 22 delivery menu" ".pvq" 2 "a.querySelector('.ikq-menu')"
ab eval 'window.__res=null;window.__build().then(n=>window.__res=String(n));1' >/dev/null; await_res 120
N=$(ab eval 'window.__html.length' | tr -d '"'); echo "len $N"; : > caps.html
for ((o=0;o<N;o+=400000)); do ab eval "window.__html.slice($o,$((o+400000)))" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s)))' >> caps.html; done
wc -c caps.html
