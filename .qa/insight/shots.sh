# Insight variant screenshots. args: W H opts...
W=$1; H=$2; shift 2
ab(){ agent-browser --session inQ "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
for o in "$@"; do
  ab open "http://localhost:3000/proto/insight/refinement?opt=$o&at=in" >/dev/null; ab wait 3000 >/dev/null
  ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
  ab eval '(async()=>{const s=document.querySelector("[data-insr]");const r=s.getBoundingClientRect();scrollTo(0,r.top+scrollY);await new Promise(r=>setTimeout(r,1400));return JSON.stringify({h:Math.round(r.height),y:Math.round(scrollY)})})()'
  ab screenshot "in-$o-$W.png" >/dev/null
done
