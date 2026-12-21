# Figma match against 69:744 (preview): the screen at page scroll 0 and 325 (end), demo paused, lines hidden
. ./lib.sh; W=${1:-1920}; H=${2:-1080}
open_pay $W $H "qdm=use"
J='const c=document.querySelector(".pvq");const app=c.querySelector(".ikq");'
ab eval "(async()=>{$J const r=c.querySelector('.pvp-railtrack');scrollTo(0,Math.ceil(scrollY+r.getBoundingClientRect().top)+2);await new Promise(x=>setTimeout(x,2600));app.dispatchEvent(new CustomEvent('pv:user',{bubbles:true}));await new Promise(x=>setTimeout(x,300));app.querySelectorAll('.ikq-row').forEach(x=>x.removeAttribute('data-focus'));c.querySelector('svg.pvp-lines').style.visibility='hidden';c.querySelector('.pvp-ov').style.visibility='hidden';window.__rect=JSON.stringify(app.querySelector('.ika-screen').getBoundingClientRect());window.__sc=app.querySelector('.ikq-scroll').scrollTop})();1" >/dev/null
sleep 3.2; R=$(ab eval 'window.__rect' | tr -d '"\\'); ab screenshot shots/fid2-0.png >/dev/null; echo "scroll0 $(ab eval 'window.__sc') rect $R"
ab eval "$J app.dispatchEvent(new CustomEvent('pv:user',{bubbles:true}));const s=app.querySelector('.ikq-scroll');s.scrollTop=s.scrollHeight;window.__sc=s.scrollTop+'/'+(s.scrollHeight-s.clientHeight);1" >/dev/null
sleep 0.6; ab screenshot shots/fid2-end.png >/dev/null; echo "scrollEnd $(ab eval 'window.__sc')"
node fid2cmp.js "$R"
