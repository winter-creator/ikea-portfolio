W=$1; H=$2; O=${3:-c}
ab(){ agent-browser --session usT "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
HW=$(sed -n "s/^HW='\(.*\)$/\1/p" transition.sh | head -1)
ab open "http://localhost:3000/proto/user-survey/refinement?opt=$O&at=ur-end" >/dev/null; ab wait 3000 >/dev/null
ab eval "$(sed -n '/^HW=/,/;1'"'"'$/p' transition.sh | sed "1s/^HW='//; \$s/'\$//")" >/dev/null
ab eval '(async()=>{const s0=__st();const p=await __w(80,60,30);const s=__st();await new Promise(r=>setTimeout(r,300));return JSON.stringify({W:innerWidth,opt:"'$O'",from:s0.y,usTop:s.usTop,end:scrollY,pastUsTop:Math.round(scrollY-s.usTop),prevented:p+"/80",done:!!s.done})})()'
