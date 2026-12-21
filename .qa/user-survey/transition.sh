# UR end -> User Survey: one new gesture drive, chain prevention, upward cancel, last VOC focus. args: W H [opt]
W=$1; H=$2; O=${3:-a}
ab(){ agent-browser --session usT "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light >/dev/null
# wheel helper: dispatch; if not prevented, scroll natively by deltaY (synthetic wheel does not scroll by itself)
HW='window.__w=async(n,dy,gap=30,after)=>{const el=document.elementFromPoint(innerWidth/2,innerHeight/2);let prevented=0;for(let k=0;k<n;k++){const e=new WheelEvent("wheel",{deltaY:typeof dy==="function"?dy(k):dy,bubbles:true,cancelable:true});el.dispatchEvent(e);if(e.defaultPrevented)prevented++;else scrollBy(0,e.deltaY);await new Promise(r=>setTimeout(r,gap))}return prevented};
window.__st=()=>{const ur=document.querySelector("[data-urs] [data-urr]");const us=document.querySelector("[data-usr]");const it=[...document.querySelectorAll("[data-urs] .urc-item")];return {y:Math.round(scrollY),urEnd:Math.round(ur.getBoundingClientRect().bottom+scrollY-innerHeight),usTop:Math.round(us.getBoundingClientRect().top+scrollY),active:it.findIndex(n=>n.hasAttribute("data-active"))+1,usState:us.dataset.autoState,run:us.dataset.autoRun,done:us.dataset.autoDone}};1'
echo "== $W x $H opt=$O"
ab open "http://localhost:3000/proto/user-survey/refinement?opt=$O&at=ur-end" >/dev/null; ab wait 3000 >/dev/null; ab eval "$HW" >/dev/null
echo "1 at UR end (no input): $(ab eval 'JSON.stringify(__st())')"
echo "2 one new gesture (20 events, decaying) then no input 2.5s:"
ab eval '(async()=>{const s0=__st();const t0=performance.now();await __w(20,k=>Math.max(1,120*Math.exp(-k*30/900)));let land=null;while(performance.now()-t0<2500){const s=__st();if(land==null&&Math.abs(s.y-s.usTop)<=1)land=Math.round(performance.now()-t0);await new Promise(r=>setTimeout(r,16))}const s=__st();return JSON.stringify({from:s0.y,to:s.y,usTop:s.usTop,landMs:land,done:s.done})})()'
echo "3 same gesture continues (inertia, no 160ms gap) after landing -> no further move:"
ab eval '(async()=>{const y0=scrollY;const p=await __w(40,40,30);return JSON.stringify({moved:Math.round(scrollY-y0),prevented:p+"/40"})})()'
echo "4 reading gesture from 900px above UR end, continuous 3s -> held at UR end, no drive; last VOC active:"
ab eval '(async()=>{await new Promise(r=>setTimeout(r,400));const s=__st();scrollTo({top:s.urEnd-900,behavior:"instant"});await new Promise(r=>setTimeout(r,600));const p=await __w(100,60,30);await new Promise(r=>setTimeout(r,300));const e=__st();return JSON.stringify({y:e.y,urEnd:e.urEnd,atUrEnd:Math.abs(e.y-e.urEnd)<=1,enteredUS:e.y>e.urEnd+2,prevented:p,active:e.active,state:e.usState})})()'
echo "5 new gesture after a pause -> drive; upward input at ~400ms cancels:"
ab eval '(async()=>{await new Promise(r=>setTimeout(r,400));const y0=scrollY;await __w(1,100);await new Promise(r=>setTimeout(r,400));const mid=scrollY;await __w(1,-60);await new Promise(r=>setTimeout(r,600));const s=__st();return JSON.stringify({from:y0,at400:mid,after:s.y,usTop:s.usTop,stopped:s.y<s.usTop-2,state:s.usState})})()'
ab errors | grep -v "closest\|^ *at \|^$" | head -3
