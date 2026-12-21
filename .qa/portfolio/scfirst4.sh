# scfirst4.sh <variant> — cold first Showcase drive at 1536 x 730 in a fresh browser, with a test style injected:
#   base = nothing, nospot = .sc-b::after hidden (hypothesis: its first-time GPU pipeline compile stalls the landing frame)
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
v=${1:-base}
ab set media light no-preference >/dev/null; ab set viewport 1536 730 >/dev/null
ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
case $v in nospot) ab eval 'const s=document.createElement("style");s.textContent=".sc-b::after{display:none!important}";document.head.append(s);1' >/dev/null ;; norad) ab eval 'const s=document.createElement("style");s.textContent=".sc-b::after{border-radius:0!important}";document.head.append(s);1' >/dev/null ;; wc) ab eval 'const s=document.createElement("style");s.textContent=".sc-b::after{will-change:transform}";document.head.append(s);1' >/dev/null ;; esac
echo "== $v"; ab eval "window.__once=1;$(cat scfirst.js)" >/dev/null; await_res 40 | head -1 | cut -c1-330
