. ./lib.sh; open_pay ${1:-1920} ${2:-1080} "qdm=use"
ab eval "(async()=>{const c=document.querySelector('.pvq');const r=c.querySelector('.pvp-railtrack');scrollTo(0,Math.ceil(scrollY+r.getBoundingClientRect().top)+2);await new Promise(x=>setTimeout(x,2600));c.querySelector('.ikq').dispatchEvent(new CustomEvent('pv:user',{bubbles:true}));window.__go=1})();1" >/dev/null
sleep 3; ab eval "$(cat geo.js)" >/dev/null; echo geo; await_res 5
