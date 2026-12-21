# args: W H mo → transitions: forward/back neighbours, fast jumps, (gesture) wheel drive, (scrub) position sweep
W=$1; H=$2; mo=$3; ui=${4:-glass}
ab(){ agent-browser --session r8t "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=jh&ui=$ui&mo=$mo&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
ab eval "$(cat lib.js)" >/dev/null
if [ "$mo" = scrub ]; then
 for p in "0 1" "1 2" "2 3" "3 2" "2 1"; do set -- $p
  ab eval "(async()=>{let w=0,at='';const a=$1,b=$2,d=b>a?1:-1;for(let k=0;k<=40;k++){const pos=a+0.5+d*k*0.025;__go(Math.floor(pos),pos-Math.floor(pos));await __sleep(60);const c=__core();if(c.w>w){w=c.w;at=pos.toFixed(3)}}__go(b,0.5);await __sleep(500);return '$W $mo s'+a+'→s'+b+' sweep worst '+w+'% at '+at+' | final '+JSON.stringify(__stat().who)})()" | tr -d '"\\'
 done
else
 pairs="0 1|1 2|2 3|3 2|2 1|1 0|0 3|3 0|1 3|3 1"
 IFS='|'; for p in $pairs; do IFS=' '; set -- $p
  ab eval "(async()=>{__go($1,0.5);await __sleep(2200);__go($2,0.5);const t0=performance.now();let w=0,at=0;while(performance.now()-t0<1900){await new Promise(r=>requestAnimationFrame(r));const c=__core();if(c.w>w){w=c.w;at=Math.round(performance.now()-t0)}}await __sleep(300);return '$W $mo s$1→s$2 worst '+w+'% @'+at+'ms | final '+JSON.stringify(__stat().who)})()" | tr -d '"\\'
 IFS='|'; done; IFS=' '
fi
if [ "$mo" = gesture ]; then
 for s in 0 1 2; do
  ab eval "(async()=>{const S=__S;const top=S.getBoundingClientRect().top+scrollY;const y0=$s===0?top:top+(S.offsetHeight-innerHeight)*($s+0.5)/4;scrollTo(0,y0);await __sleep(2200);dispatchEvent(new WheelEvent('wheel',{deltaY:120,cancelable:true,bubbles:true}));const t0=performance.now();let w=0,at=0;while(performance.now()-t0<2600){await new Promise(r=>requestAnimationFrame(r));const c=__core();if(c.w>w){w=c.w;at=Math.round(performance.now()-t0)}}const lp=getComputedStyle(S.querySelector('.inj')).getPropertyValue('--lp');const done=S.querySelector('.inj').getAttribute('data-auto-done');return '$W gesture wheel from s$s: worst '+w+'% @'+at+'ms | land scene='+S.querySelector('.inj').dataset.scene+' lp='+lp+' '+done+' | '+JSON.stringify(__stat().who)})()" | tr -d '"\\'
 done
fi
