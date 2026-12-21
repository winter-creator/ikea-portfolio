cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../int
ab set viewport ${1:-1920} ${2:-1080} >/dev/null; ab open "http://localhost:3000/proto/preview" >/dev/null; ab wait 5000 >/dev/null
ab eval "$(cat use.js)" >/dev/null; await_res 60
ab eval "(()=>{const s=document.querySelector('.pvq');const a=[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));a.dispatchEvent(new CustomEvent('pv:user',{bubbles:true}));a.querySelector('.ikq-ship').click();const r=a.querySelector('.ika-screen').getBoundingClientRect();window.__r=JSON.stringify([r.left,r.top,r.width,r.height]);})();1" >/dev/null
sleep 0.6; ab eval 'window.__r'; ab screenshot "$(pwd)/ship-menu.png" >/dev/null
