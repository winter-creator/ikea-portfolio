W=$1;HH=$2;O=$3
ab(){ agent-browser --session tr$W "$@" 2>/dev/null; }
ab set viewport $W $HH >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=$O&at=us2" >/dev/null; ab wait 3800 >/dev/null; ab eval "$(cat ../../user-survey/stage-helpers-apr2.js)" >/dev/null
D='k=>Math.max(4,120*Math.pow(.85,k))'
echo "$O $W: down $(ab eval "(async()=>{await __sl(400);const y0=Math.round(scrollY);await __w(20,$D);await __sl(2300);const s=document.querySelector('[data-insr]');return JSON.stringify({y0,y:Math.round(scrollY),top:Math.round(s.getBoundingClientRect().top+scrollY),run:s.dataset.autoRun&&JSON.parse(s.dataset.autoRun).dur})})()") | up $(ab eval "(async()=>{await __sl(400);await __w(12,k=>-($D)(k));await __sl(1500);const s=document.querySelector('[data-insr]');return JSON.stringify({y:Math.round(scrollY),insTop:Math.round(s.getBoundingClientRect().top+scrollY),usStage:document.querySelector('.us--final [data-group][data-active]')?.dataset.group})})()") mon=$(ab eval 'JSON.stringify(__mon)') err=[$(ab errors | head -2)]"
