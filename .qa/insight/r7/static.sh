# args: W H ui mo → stages 0–3 at lp .1/.5/.9: content + coverage; screenshot at lp .5
W=$1; H=$2; ui=$3; mo=$4
ab(){ agent-browser --session r7 "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=jh&ui=$ui&mo=$mo&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
ab eval "$(cat lib.js)" >/dev/null
for st in 0 1 2 3; do
 ab eval "(async()=>{const o=[];for(const lp of [0.1,0.5,0.9]){__go($st,lp);await __sleep(lp===0.1?2200:400);o.push('lp'+lp+' '+JSON.stringify(__stat()).replace(/\"/g,''))}__go($st,0.5);await __sleep(600);return '$W $ui/$mo s$st nav='+__nav()+' | '+o.join(' | ')})()" | tr -d '"'
 ab screenshot "shot-$W-$ui-$mo-s$st.png" >/dev/null
done
