# args: W H scale tag — drive to cat 01 then shoot burst during demo; reports screen rect (css px)
W=$1; H=$2; S=$3; T=$4
ab(){ agent-browser --headed --session phd "$@" 2>/dev/null; }
ab set viewport $W $H $S >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=cat&cly=tab&ctr=slide&cin=intro" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click(); const s=document.createElement("style"); s.textContent="nextjs-portal{display:none!important}"; document.head.appendChild(s); 1' >/dev/null
ab eval '(()=>{const t=document.querySelector(".pvp:not(.pvc) .pvp-railtrack");const n=6;const top=Math.ceil(scrollY+t.getBoundingClientRect().top);const L=(t.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+(n-1)*L)+2);return 1})()' >/dev/null
ab wait 2600 >/dev/null
for k in 1 2; do ab eval '(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<12;i++){const e=new WheelEvent("wheel",{deltaY:100,cancelable:true,bubbles:true});window.dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,100);await sleep(16)}})();1' >/dev/null; ab wait 1400 >/dev/null; done
ab eval '(()=>{const p=document.querySelector(".pvc .ikc-panes").getBoundingClientRect();return JSON.stringify([p.left,p.top,p.right,p.bottom])})()'
for i in $(seq 1 14); do ab screenshot "shots/$T-b$i.png" >/dev/null; done
