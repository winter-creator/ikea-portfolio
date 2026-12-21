# args: W H → per stage: rects of hero icon, text, quotes on the final web vs the approved comparison state
W=$1; H=$2
ab(){ agent-browser --session fq "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
get(){ ab open "$1" >/dev/null; ab wait 3200 >/dev/null; ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
 ab eval "(async()=>{const S=document.querySelector('[data-insr]');const top=S.getBoundingClientRect().top+scrollY,span=S.offsetHeight-innerHeight;const R=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(v=>Math.round(v)).join(',')};const o=[];for(const st of [0,1,2,3]){scrollTo(0,top+span*(st+.5)/4);await new Promise(r=>setTimeout(r,2400));
 const hero=S.querySelector('[data-pos=hero] img');const txt=S.querySelector('.inj-scene[data-on] .inj-txt,.isf-scene[data-on] .isf-txt');const intro=S.querySelector('.injp-intro:not([aria-hidden=true]),.isf-intro:not([aria-hidden=true])');
 const qs=[...S.querySelectorAll('.inj-scene[data-on] .jht,.isf-scene[data-on] .isf-q')].map(q=>q.querySelector('.jht__av,.isf-q__av').textContent+'@'+R(q)+'/bq'+R(q.querySelector('blockquote')));
 o.push('s'+st+' intro:'+(intro?R(intro.querySelector('h3')):'-')+' hero:'+(hero?R(hero):'-')+' txt:'+(txt?R(txt):'-')+' q:'+qs.join(' '))}return o.join(' || ')})()" | tr -d '"'; }
A=$(get "http://localhost:3000/proto/insight/refinement?opt=jh&ui=chip&mo=seq&at=in")
B=$(get "http://localhost:3000/proto/showcase?at=in")
[ "$A" = "$B" ] && echo "$W IDENTICAL: $B" | sed 's/ || /\n   /g' || { echo "$W DIFF"; echo "cmp: $A" | sed 's/ || /\n   /g'; echo "fin: $B" | sed 's/ || /\n   /g'; }
