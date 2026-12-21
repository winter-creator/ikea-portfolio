# cartbtn.sh [base] [tag] — PDP buy-bar cart button: annotation 15 with the order guide on (data-g o*) and annotation 16
# (guide of 15 off). Saves cart-<tag>-<state>.png + rects/styles in stdout (crop afterwards with cartcrop.cjs).
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
B=${1:-http://localhost:3100}; T=${2:-x}
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "$B/" >/dev/null; ab wait 5000 >/dev/null
go(){ ab eval "(()=>{const s=document.querySelector('.pvd');const ct=s.querySelector('.pvp-railtrack');const n=+getComputedStyle(ct).getPropertyValue('--n');const top=Math.ceil(scrollY+ct.getBoundingClientRect().top);const L=(ct.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+$1*L)+2);return n})()" >/dev/null; }
I='(()=>{const a=[...document.querySelector(".pvd").querySelectorAll(".ikd")].find(a=>!a.closest("[inert]"));const b=a.querySelector(".ikd-buy__like"),im=b.querySelector("img"),cs=getComputedStyle(b),r=b.getBoundingClientRect(),ri=im.getBoundingClientRect();return JSON.stringify({g:a.dataset.g||"",rect:[r.x,r.y,r.width,r.height].map(Math.round),img:[ri.x-r.x,ri.y-r.y,ri.width,ri.height].map(v=>+v.toFixed(1)),src:im.getAttribute("src").split("/").pop(),bg:cs.backgroundColor,shadow:cs.boxShadow,blur:cs.backdropFilter,radius:cs.borderRadius,op:cs.opacity})})()'
go 0; for i in $(seq 1 30); do sleep 0.5; g=$(ab eval '[...document.querySelector(".pvd").querySelectorAll(".ikd")].find(a=>!a.closest("[inert]")).dataset.g||""'); [ "$g" = '"o4"' ] && break; done
echo "a15-guide: $(ab eval "$I")"; ab screenshot "cart-$T-a15.png" >/dev/null
go 1; sleep 6; echo "a16: $(ab eval "$I")"; ab screenshot "cart-$T-a16.png" >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 300)"
