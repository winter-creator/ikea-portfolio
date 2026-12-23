# closing-measure.sh [base] — R5-D+ geometry for the Figma sync (2026-12-23): 1920×1080, states before / value / thanks /
# end (comparison page state lock, timing B = the final timing). Rects relative to the section, key computed styles.
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
B=${1:-http://localhost:3100}/proto/closing?v=r5dp
M='(()=>{const s=document.querySelector(".cl");const S=s.getBoundingClientRect();const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [+(r.left-S.left).toFixed(1),+(r.top-S.top).toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};const q=x=>s.querySelector(x);const cs=(e,k)=>k.map(p=>getComputedStyle(e)[p]);
const range=e=>{const g=document.createRange();g.selectNodeContents(e);return [...g.getClientRects()].map(r=>[+(r.left-S.left).toFixed(1),+(r.top-S.top).toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)])};
const p=q(".r5__paper");const a=p.getAnimations()[0];
return JSON.stringify({u:getComputedStyle(q(".r5")).getPropertyValue("--u"),paperT:getComputedStyle(p).transform,anim:a?Math.round(a.currentTime):null,
device:R(q(".r5__device")),deviceCS:cs(q(".r5__device"),["backgroundImage","boxShadow","borderRadius"]),throat:R(q(".r5__throat")),throatCS:cs(q(".r5__throat"),["backgroundColor","borderRadius"]),
feed:R(q(".r5__feed")),feedCS:cs(q(".r5__feed"),["filter","clipPath"]),paper:R(p),sheet:R(q(".r5__sheet")),sheetCS:cs(q(".r5__sheet"),["backgroundImage","backgroundColor","padding"]),
lip:cs(q(".r5__sheet"),[]).concat([getComputedStyle(q(".r5__sheet"),"::before").height,getComputedStyle(q(".r5__sheet"),"::before").backgroundImage]),
perf:R(q(".r5__perf")),perfCS:cs(q(".r5__perf"),["backgroundImage","backgroundSize"]),
h2:R(q("h2")),h2lines:[...s.querySelectorAll("h2 span")].map(e=>range(e)),h2CS:cs(q("h2"),["fontFamily","fontSize","fontWeight","letterSpacing","lineHeight","color","textShadow"]),
ul:R(q(".r5__values")),ulCS:cs(q(".r5__values"),["borderTop","fontSize","fontWeight","letterSpacing","lineHeight","color"]),li:[...s.querySelectorAll(".r5__values li")].map(l=>({li:R(l),check:R(l.querySelector("svg")),text:range(l.querySelector("span")),bb:getComputedStyle(l).borderBottom})),checkCS:cs(q(".r5__check"),["stroke","strokeWidth"]),
foot:R(q(".r5__foot")),logo:R(q(".r5__logo")),logoCS:cs(q(".r5__logo"),["mixBlendMode"]),tail:R(q(".r5__tail")),tear:R(q(".r5__tear")),tearCS:cs(q(".r5__tear"),["backgroundImage"]),tearSvg:getComputedStyle(q(".r5")).getPropertyValue("--tear").slice(0,60),
clip:(()=>{const f=q(".r5__feed").getBoundingClientRect();return +(f.top-S.top).toFixed(1)})()})})()'
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null
for at in before value thanks end; do
  ab open "$B&at=$at" >/dev/null; ab wait 5000 >/dev/null
  echo "== $at"; ab eval "$M"
  ab screenshot "closing-$at.png" >/dev/null
done
ab open "$B&at=end" >/dev/null; ab wait 4000 >/dev/null
echo "== tear path"; ab eval 'getComputedStyle(document.querySelector(".r5")).getPropertyValue("--tear")' | head -c 6000; echo
echo "errors: $(ab errors 2>&1 | head -c 300)"
