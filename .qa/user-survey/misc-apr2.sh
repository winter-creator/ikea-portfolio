ab(){ agent-browser --session usR "$@" 2>/dev/null; }
B="http://localhost:3000/proto/user-survey/refinement"
for V in "1920 1080" "1536 730"; do set -- $V
 ab set viewport $1 $2 >/dev/null; ab set media light no-preference >/dev/null
 for S in us1r us2; do
  ab open "$B?opt=apr2&dim=0.3&at=$S" >/dev/null; ab wait 2500 >/dev/null
  ab eval 'history.replaceState(null,"",location.pathname+"?opt=apr2&dim=0.3");1' >/dev/null
  pre=$(ab eval 'Math.round(scrollY)')
  ab reload >/dev/null; ab wait 2500 >/dev/null
  echo "reload $1x$2 $S: before $pre after $(ab eval '(()=>{const st=JSON.parse(document.querySelector(".usapr2").dataset.stageY);const a=[...document.querySelectorAll(".usapr2 [data-group]")].findIndex(g=>g.hasAttribute("data-active"));return JSON.stringify({y:Math.round(scrollY),st,active:a,restore:document.querySelector(".usapr2").dataset.qaRestore})})()')"
 done
done
ab set viewport 1920 1080 >/dev/null; ab set media light reduced-motion >/dev/null
ab open "$B?opt=apr2&dim=0.3&at=us" >/dev/null; ab wait 2500 >/dev/null
echo "reduced: $(ab eval '(()=>{const E=document.querySelector(".usapr2");const g=[...E.querySelectorAll("[data-group]")];const s=document.querySelector("[data-usr]").getBoundingClientRect();return JSON.stringify({focus:E.hasAttribute("data-focus"),op:g.map(x=>getComputedStyle(x).opacity),tr:getComputedStyle(g[1]).transitionDuration,secH:Math.round(s.height),ratio:+(s.height/innerHeight).toFixed(2),peek:E.dataset.qaPeek,label1:Math.round(g[0].querySelector(".us-group").getBoundingClientRect().top-s.top),head:Math.round(E.querySelector(".us-heading").getBoundingClientRect().top-s.top),state:E.dataset.autoState||null})})()')"
ab eval '(async()=>{const y=scrollY;window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,1500));return Math.round(scrollY-y)})()' | sed 's/^/reduced ArrowDown auto move px (native key not simulated): /'
ab set viewport 800 900 >/dev/null; ab set media light no-preference >/dev/null
ab open "$B?opt=apr2&dim=0.3&at=us" >/dev/null; ab wait 2500 >/dev/null
echo "800: $(ab eval '(()=>{const E=document.querySelector(".usapr2");const g=[...E.querySelectorAll("[data-group]")];return JSON.stringify({cols:getComputedStyle(E).gridTemplateColumns,focus:E.hasAttribute("data-focus"),op:g.map(x=>getComputedStyle(x).opacity),gap2:Math.round(g[1].getBoundingClientRect().top-g[0].getBoundingClientRect().bottom),hOverflow:document.documentElement.scrollWidth-innerWidth})})()')"
ab set viewport 1920 1080 >/dev/null
for o in apr ap app; do ab open "$B?opt=$o&dim=0.3&at=us" >/dev/null; ab wait 2500 >/dev/null
 echo "regress $o: $(ab eval '(()=>{const s=document.querySelector("[data-usr]");const E=s.querySelector("[data-focus]");return JSON.stringify({secH:Math.round(s.getBoundingClientRect().height),stage:E&&E.dataset.stageY||null,mix:E&&E.dataset.qaMix||null,op:[...s.querySelectorAll("[data-group]")].map(x=>getComputedStyle(x).opacity)})})()')"; done
