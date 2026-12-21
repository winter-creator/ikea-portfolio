# args: W H query tag  — go to Main home's last stage, then one wheel gesture per stage; shot after each landing
W=$1; H=$2; Q=$3; T=$4; N=${5:-4}
ab(){ agent-browser --session pcat "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=cat&$Q" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click(); const s=document.createElement("style"); s.textContent="nextjs-portal{display:none!important}"; document.head.appendChild(s); 1' >/dev/null
ab eval '(()=>{const t=document.querySelector(".pvp:not(.pvc) .pvp-railtrack");const n=6;const top=Math.ceil(scrollY+t.getBoundingClientRect().top);const L=(t.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+(n-1)*L)+2);return 1})()' >/dev/null
ab wait 2600 >/dev/null; ab screenshot "shots/$T-$W-s0.png" >/dev/null
for k in $(seq 1 $N); do
  ab eval '(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<12;i++){const e=new WheelEvent("wheel",{deltaY:100,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,100);await sleep(16)}})();1' >/dev/null
  ab wait ${WAIT:-2600} >/dev/null
  ab screenshot "shots/$T-$W-s$k.png" >/dev/null
  ab eval '(()=>{const c=document.querySelector(".pvc");return JSON.stringify({k:'$k',y:Math.round(scrollY),done:c.getAttribute("data-auto-done"),on:[...c.querySelectorAll(".pvp-group")].map(g=>g.hasAttribute("data-on")?1:0).join(""),paths:c.querySelector("svg.pvp-lines").querySelectorAll("path").length})})()'
done
ab errors | head -5
