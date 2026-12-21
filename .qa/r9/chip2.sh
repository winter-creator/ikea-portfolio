# chip2.sh N — PDP 15 demo frozen at its N-th 1300 ms hold (2 = o3, 3 = o4); device crop screenshot
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 7000 >/dev/null
ab eval "window.__go=['.pvd',0];$(cat go.js)" >/dev/null; await_res 20 >/dev/null
ab eval "window.__res=null;(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const a=document.querySelector('.pvd .ikd');const tgt='o$1'==='o2'?'o3':'o4';const st=window.setTimeout;window.setTimeout=(f,ms,...x)=>st(f,ms===1300&&a.getAttribute('data-g')===tgt?60000:ms,...x);for(let i=0;i<800&&a.getAttribute('data-g')!==tgt;i++)await sl(15);await sl(600);window.__res=a.getAttribute('data-g')+' y '+Math.round(a.querySelector('.ika-scroll').scrollTop)})();1" >/dev/null; await_res 30
ab screenshot "$(pwd)/shots/chip-$1.png" >/dev/null; echo ok
