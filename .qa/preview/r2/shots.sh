# args: W H fx ly beats...   (beat index 0..5; -1 = head)
W=$1; H=$2; FX=$3; LY=$4; shift 4
ab(){ agent-browser --session pq2 "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=ap&fx=$FX&ly=$LY" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click(); const s=document.createElement("style"); s.textContent="nextjs-portal{display:none!important}"; document.head.appendChild(s); 1' >/dev/null
for b in "$@"; do
  ab eval "(()=>{const r=document.querySelector('.pvp-railtrack');if(r){const top=r.getBoundingClientRect().top+scrollY;const span=r.offsetHeight-innerHeight;scrollTo(0,top+span*($b+.5)/6);return}const e=document.querySelector('.pva-beat[data-b=\"$b\"]');const t=e.getBoundingClientRect().top+scrollY;scrollTo(0,t+e.offsetHeight/2-innerHeight/2)})()" >/dev/null
  ab wait ${WAIT:-1600} >/dev/null
  ab screenshot "$FX-$LY-$W-b$b.png" >/dev/null
  ab eval "(()=>{const p=document.querySelector('.pvp');const svg=p.querySelector('svg.pv-lines');return JSON.stringify({b:$b,focus:p.dataset.focus,paths:[...svg.querySelectorAll('path')].map(x=>x.getAttribute('d')).join(' | ')})})()"
done
ab errors | head -3
