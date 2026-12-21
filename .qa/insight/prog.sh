# args: W H opt fractions... (fraction of section scroll range = height - vh)
W=$1; H=$2; o=$3; shift 3
ab(){ agent-browser --session inQ "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=$o&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
for f in "$@"; do
  ab eval "(async()=>{const s=document.querySelector('[data-insr]');const top=s.getBoundingClientRect().top+scrollY;const span=Math.max(0,s.offsetHeight-innerHeight);scrollTo(0,top+span*$f);await new Promise(r=>setTimeout(r,900));return JSON.stringify({f:$f,y:Math.round(scrollY-top),span})})()"
  ab screenshot "p-$o-$W-$f.png" >/dev/null
done
