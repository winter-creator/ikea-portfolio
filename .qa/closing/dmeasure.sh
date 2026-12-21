# dmeasure.sh — D shelf geometry (item / device / shelf / line) at 1920×1080
ab(){ agent-browser "$@" 2>/dev/null; }
for vp in "1920 1080" "390 844"; do ab set viewport $vp >/dev/null; ab open "http://localhost:3000/proto/closing?v=d" >/dev/null; ab wait 4000 >/dev/null
ab eval '(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};const s=document.querySelector(".cl-d__shelf");const a=getComputedStyle(s,"::after");return JSON.stringify({shelf:r(s),pb:getComputedStyle(s).paddingBottom,after:[a.top,a.bottom,a.height],item:r(s.querySelector(".cl-d__item")),dev:r(s.querySelector(".cl-d__dev")),img:r(s.querySelector(".cl-d__dev img")),name:r(s.querySelector(".cl-d__name"))})})()'; ab screenshot "d-$(echo $vp | cut -d" " -f1).png" >/dev/null; done
