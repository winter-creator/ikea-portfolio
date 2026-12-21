cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 7000 >/dev/null
ab eval "window.__go=['.pvq',2];$(cat go.js)" >/dev/null; await_res 20 >/dev/null
# freeze the demo at its menu beat: wait for the demo menu, then stop the page timers' effect by patching setTimeout (QA only)
ab eval 'window.__res=null;(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,ms===1700?60000:ms,...a);for(let i=0;i<600&&!document.querySelector(".pvq .ikq-menu");i++)await sl(15);await sl(400);window.__res="frozen"})();1' >/dev/null; await_res 20
ab screenshot "$(pwd)/shots/pay22-menu.png" >/dev/null; echo ok
