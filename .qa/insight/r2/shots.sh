# usage: shots.sh W H opt steps   (steps = number of track steps; F uses viewport pages)
W=$1;H=$2;O=$3;N=$4
ab(){ agent-browser --session r2$W "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=$O&at=in" >/dev/null; ab wait 3800 >/dev/null
ab eval 'document.querySelector(".usr-panel__btn")?.click()' >/dev/null
ab wait 300 >/dev/null
for k in $(seq 0 $((N-1))); do
  ab eval "(()=>{const s=document.querySelector('[data-insr]');const t=s.getBoundingClientRect().top+scrollY;const h=s.offsetHeight-innerHeight;const n=$N;const tgt='$O'==='f'? t+$k*innerHeight : t+Math.max(0,h)*(($k+0.5)/n);scrollTo(0,Math.round(tgt));return 1})()" >/dev/null
  ab wait 1300 >/dev/null
  ab screenshot "$O-$W-s$k.png" >/dev/null
done
echo "$O $W x $H: $(ab eval "JSON.stringify({secH:document.querySelector('[data-insr]').offsetHeight,vh:innerHeight,errs:0})") err=[$(ab errors | head -2)]"
