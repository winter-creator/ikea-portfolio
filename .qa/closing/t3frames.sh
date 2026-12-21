# t3frames.sh — H3 sequence frames at fixed times: every animation in the stage paused at currentTime = t
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
ab set viewport 1920 1080 >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000/proto/closing?v=t3" >/dev/null; ab wait 5000 >/dev/null
for t in 0 900 1800 2400 2700 3000 3300 4000; do
  ab eval "(()=>{const a=document.getAnimations();a.forEach(x=>{x.pause();x.currentTime=$t});const v=document.querySelector('.cl-t3__value'),h=document.querySelector('.cl--t3 h2');const r=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round)};return JSON.stringify({n:a.length,value:r(v),vOp:getComputedStyle(v).opacity,vCol:getComputedStyle(v).color,thanksOp:getComputedStyle(h).opacity})})()" | sed "s/^/t=$t /"
  ab screenshot "t3-f$t.png" >/dev/null
done
echo "errors: $(ab errors 2>&1 | head -c 300)"
