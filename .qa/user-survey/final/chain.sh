W=$1;H=$2
ab(){ agent-browser --session usCh "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=a&at=top" >/dev/null; ab wait 3500 >/dev/null; ab eval "$(cat ../stage-helpers-apr2.js)" >/dev/null
D='k=>Math.max(4,120*Math.pow(.85,k))'
echo "== $W x $H"
echo "1 UR end -> US: $(ab eval "(async()=>{const ur=document.querySelector('[data-urs] [data-urr]');scrollTo(0,ur.getBoundingClientRect().bottom+scrollY-innerHeight);await __sl(900);const y0=Math.round(scrollY);await __w(20,$D);await __sl(2300);return JSON.stringify({y0,y:Math.round(scrollY),usTop:Math.round(document.querySelector('[data-usr]').getBoundingClientRect().top+scrollY),st:__S(),active:__A()})})()")"
echo "2 US1 -> US2: $(ab eval "(async()=>JSON.stringify({...await __tl(()=>__w(20,$D)),st:__S()}))()")"
echo "3 US2 -> Insight: $(ab eval "(async()=>{await __sl(400);const y0=Math.round(scrollY);await __w(20,$D);await __sl(2300);const ins=document.querySelector('[data-insr]');return JSON.stringify({y0,y:Math.round(scrollY),insTop:Math.round(ins.getBoundingClientRect().top+scrollY),usBottomMinusVh:Math.round(document.querySelector('[data-usr]').getBoundingClientRect().bottom+scrollY-innerHeight),run:ins.dataset.autoRun})})()")"
echo "4 up native from Insight top then up gesture to US2 region: $(ab eval "(async()=>{await __sl(400);await __w(12,k=>-($D)(k));await __sl(1500);return JSON.stringify({y:Math.round(scrollY),st:__S(),active:__A()})})()")"
echo "5 new up gesture -> US1: $(ab eval "(async()=>{await __sl(400);scrollTo(0,__S().to);await __sl(500);const r=await __tl(()=>__w(20,k=>-($D)(k)));return JSON.stringify({...r,st:__S()})})()")"
echo "6 chain: one long down gesture from US1 (no gap): $(ab eval "(async()=>{await __sl(400);const p=await __w(100,60,30);await __sl(1500);return JSON.stringify({y:Math.round(scrollY),st:__S(),prevented:p,active:__A()})})()")"
echo "mon: $(ab eval 'JSON.stringify(__mon)')  errors: $(ab errors | head -3)"
