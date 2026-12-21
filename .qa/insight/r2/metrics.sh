W=$1;H=$2;O=$3;N=$4
ab(){ agent-browser --session m$W "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=$O&at=in" >/dev/null; ab wait 3800 >/dev/null
ab eval 'document.querySelector(".usr-panel__btn")?.click()' >/dev/null
for k in $(seq 0 $((N-1))); do
  ab eval "(()=>{const s=document.querySelector('[data-insr]');const t=s.getBoundingClientRect().top+scrollY;const h=s.offsetHeight-innerHeight;scrollTo(0,Math.round('$O'==='f'? t+$k*innerHeight : t+Math.max(0,h)*(($k+0.5)/$N)));return 1})()" >/dev/null
  ab wait 1300 >/dev/null
  echo "$O s$k $(ab eval "$(cat vis.js)")"
done
