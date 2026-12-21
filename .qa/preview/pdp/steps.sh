# steps.sh query N prefix — PDP head, then one wheel gesture per step; screenshot ~1.6 s after each land; push mid-frame first
Q=$1; N=$2; P=$3
ab(){ agent-browser --session pstep "$@" 2>/dev/null; }
W='(async()=>{for(let i=0;i<12;i++){const e=new WheelEvent("wheel",{deltaY:100,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,100);await new Promise(r=>setTimeout(r,16))}})();1'
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pdp&$Q" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "const p=document.querySelector('.pvl .pvp-railtrack'),L=(p.offsetHeight-innerHeight)/3;scrollTo(0,Math.ceil(scrollY+p.getBoundingClientRect().top+2*L)+2);1" >/dev/null; ab wait 2600 >/dev/null
ab eval "$W" >/dev/null; ab wait 640 >/dev/null; ab screenshot "shots/$P-push.png" >/dev/null
ab wait 2000 >/dev/null; ab screenshot "shots/$P-head.png" >/dev/null
for K in $(seq 0 $((N-1))); do ab eval "$W" >/dev/null; ab wait 2900 >/dev/null; ab screenshot "shots/$P-s$K.png" >/dev/null; done
echo done
