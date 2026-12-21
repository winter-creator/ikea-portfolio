# chips.sh — PDP 15 demo frames (device crop) over one loop at 1920×1080
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9; mkdir -p shots
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 6000 >/dev/null
ab eval "window.__go=['.pvd',0];$(cat go.js)" >/dev/null; await_res 20
for i in $(seq -w 1 20); do ab screenshot "$(pwd)/shots/c15-$i.png" >/dev/null; ab eval "JSON.stringify({g:document.querySelector('.pvd .ikd')?.getAttribute('data-g'),y:Math.round(document.querySelector('.pvd .ikd .ika-scroll')?.scrollTop||0)})"; sleep 0.45; done
