cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../figma-sync
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio?at=pv" >/dev/null; ab wait 7000 >/dev/null
ab eval "window.__go=['.pvc',0];$(cat ../r9/go.js)" >/dev/null; await_res 20
ab eval 'window.__res=null;(async()=>{const sl=m=>new Promise(r=>setTimeout(r,m));const s=document.querySelector(".pvc");const o=[];for(let i=0;i<40;i++){o.push([[...s.querySelectorAll(".pv-note[data-live=\"1\"] .pv-note__n")].map(e=>e.textContent).join(),!!s.querySelector(".ikc-pill[data-open]"),s.querySelectorAll(".ika").length]);await sl(250)}window.__res=JSON.stringify(o)})();1' >/dev/null; await_res 30
