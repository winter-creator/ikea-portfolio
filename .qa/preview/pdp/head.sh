W=$1; H=$2; Q=$3; O=$4
ab(){ agent-browser --session phd$W$O "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pdp&$Q" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "(()=>{const h=document.querySelector('.pvd .pva-head');scrollTo(0,Math.ceil(scrollY+h.getBoundingClientRect().top));return 1})()" >/dev/null; ab wait 1800 >/dev/null
r=$(ab eval "(()=>{const h=document.querySelector('.pvd .pva-head');const k=[...h.children].reduce((a,c)=>{const r=c.getBoundingClientRect();return [Math.min(a[0],r.top),Math.max(a[1],r.bottom)]},[1e9,-1e9]);const ps=[...h.querySelectorAll('.pv-p')].map(p=>Math.round(p.getBoundingClientRect().height));const keys=h.querySelectorAll('.pv-key').length;return JSON.stringify({contentH:Math.round(k[1]-k[0]),top:Math.round(k[0]),bottom:Math.round(k[1]),vh:innerHeight,paras:ps,keys,quote:h.querySelector('.pv-heading').textContent,mini:document.querySelector('.pvd .pvp-mini__q').textContent})})()")
ab screenshot "shots/head-$O-$W.png" >/dev/null; echo "$W $O $r"
