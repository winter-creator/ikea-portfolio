# UR end -> US with ONE continuous gesture (80 events / 30ms, no gap): must stop at US top (no chain into Stage 02)
ab(){ agent-browser --session usT "$@" 2>/dev/null; }
for V in "1920 1080" "1440 900" "1536 730"; do set -- $V
ab set viewport $1 $2 >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000/proto/user-survey/refinement?opt=apr2&dim=0.3&at=ur-end" >/dev/null; ab wait 3200 >/dev/null; ab eval "$(cat stage-helpers-apr2.js)" >/dev/null
echo "$1x$2 $(ab eval '(async()=>{const p=await __w(80,k=>Math.max(30,120*Math.pow(.97,k)),30);await __sl(2500);const us=Math.round(document.querySelector("[data-usr]").getBoundingClientRect().top+scrollY);const st=__S();return JSON.stringify({y:Math.round(scrollY),usTop:us,pastUsTop:Math.round(scrollY)-us,stage1:st.from,stage2:st.to,active:__A(),prevented:p})})()')"
done
