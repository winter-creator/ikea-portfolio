#!/bin/bash
# usage: timing4.sh W H OPT "DD DL ..." — Route Line timing after the Showcase → Overview drive (06 options)
W=$1; H=$2; O=$3; S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
for c in $4; do DD=${c%:*}; DL=${c#*:}
  ab open "http://localhost:3000/proto/overview/refinement?opt=$O&dd=$DD&dl=$DL" >/dev/null; ab wait 2600 >/dev/null; ab mouse move $((W/3)) $((H/2)) >/dev/null
  ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 2000 >/dev/null
  ab eval "(()=>{window.__t={};const l=document.querySelector('.nx__line'),d=document.querySelector('.nx__dot');l.addEventListener('transitionstart',()=>__t.ls=performance.now());l.addEventListener('transitionend',()=>__t.le=performance.now());d.addEventListener('transitionend',()=>__t.de=performance.now());new MutationObserver(()=>{if(document.querySelector('.sc .ov').dataset.autoState!=='running'&&__t.rs&&!__t.re)__t.re=performance.now();if(document.querySelector('.sc .ov').dataset.autoState==='running'&&!__t.rs)__t.rs=performance.now()}).observe(document.querySelector('.sc .ov'),{attributes:true});return 1})()" >/dev/null
  ab mouse wheel 120 >/dev/null; ab wait $((1200+DD+DL+900)) >/dev/null
  echo "$O ${W}x$H dur=$DD delay=$DL :: $(ab eval "(()=>{const t=__t,R=x=>x==null?'-':Math.round(x);return 'drive '+R(t.re-t.rs)+'ms | line start +'+R(t.ls-t.re)+' | line end +'+R(t.le-t.re)+' (draw '+R(t.le-t.ls)+') | goal filled +'+R(t.de-t.re)+' | topErr '+(Math.round(document.querySelector('[data-ovr]').getBoundingClientRect().top*10)/10)})()")"
done
echo "errors: $(ab errors 2>&1 | head -c 200)"
