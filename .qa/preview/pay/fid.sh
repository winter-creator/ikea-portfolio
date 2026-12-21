# Figma match: the Payment screen at rest (demo paused by a pv:user, no guide) vs the original 62:79 screen
. ./lib.sh; W=${1:-1920}; H=${2:-1080}
open_pay $W $H "qdm=use"
ab eval '(async()=>{const c=document.querySelector(".pvq");const r=c.querySelector(".pvp-railtrack");const L=(r.offsetHeight-innerHeight)/5;scrollTo(0,Math.ceil(scrollY+r.getBoundingClientRect().top)+2);await new Promise(x=>setTimeout(x,2500));c.querySelector(".ikq").dispatchEvent(new CustomEvent("pv:user",{bubbles:true}));await new Promise(x=>setTimeout(x,400));c.querySelector(".ikq").querySelectorAll(".ikq-row").forEach(x=>x.removeAttribute("data-focus"));document.querySelector("svg.pvp-lines")&&c.querySelector("svg.pvp-lines").style.setProperty("visibility","hidden");c.querySelector(".pvp-ov").style.visibility="hidden";window.__rect=JSON.stringify(c.querySelector(".ikq .ika-screen").getBoundingClientRect())})();1' >/dev/null
sleep 3.5
R=$(ab eval 'window.__rect' | tr -d '"\\')
ab screenshot shots/fid-$W.png >/dev/null
echo "rect $R"
node fidcmp.js shots/fid-$W.png "$R" shots/fid-$W-side.png
