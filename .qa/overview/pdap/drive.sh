#!/bin/bash
# usage: drive.sh W H LW PM [shots] — real 3-wheel path Cover → Showcase → Overview; per-frame log of lamp / reveal / collision
W=$1; H=$2; LW=$3; PM=$4; SHOT=$5; S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
OUT="C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/pdap/shots"; mkdir -p "$OUT"
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/overview/refinement?opt=pd-ap&line=scroll&map=visible&lw=$LW&pm=$PM" >/dev/null; ab wait 2600 >/dev/null
ab eval "const s=document.createElement('style');s.textContent='nextjs-portal,.ovr-panel,.ovr-panel__show{display:none!important}';document.head.appendChild(s);1" >/dev/null
ab mouse move $((W/3)) $((H/2)) >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
# logger: every frame while the Overview drive runs (+700ms after)
ab eval '(()=>{window.__log=[];const ov=document.querySelector(".sc .ov");const el=document.querySelector(".pd-ap");const sec=el.closest("[data-ovr]");const p=el.querySelector(".nx__line");const ph=el.querySelector(".pd__photo");
const its=[".nx-p1",".nx-p2",".nx__goal p"].map(s=>el.querySelector(s));let t0=0,end=0;
const f=now=>{const st=ov.dataset.autoState;if(st==="running"&&!t0)t0=now;if(t0&&st!=="running"&&!end)end=now;
if(t0&&(!end||now-end<900)){const sb=sec.getBoundingClientRect();const lb=ph.getBoundingClientRect();const sw=lb.width*381/408;const cx=lb.left+lb.width/2;
const shade={l:cx-sw/2,r:cx+sw/2,t:lb.top+lb.height*100/258,b:lb.top+lb.height*249/258};
const row={t:Math.round(now-t0),s:+(1-sb.top/innerHeight).toFixed(3),tip:Math.round(lb.top-sb.top),f:el.dataset.f,v:el.dataset.v,lit:el.style.getPropertyValue("--lit"),e:[],hit:[]};
for(const n of its){const e=+(n.style.getPropertyValue("--e")||1);row.e.push(e);const b=n.getBoundingClientRect();const ox=Math.min(shade.r,b.right)-Math.max(shade.l,b.left),oy=Math.min(shade.b,b.bottom)-Math.max(shade.t,b.top);row.hit.push(ox>0&&oy>0&&e>0.02?Math.round(ox)+"x"+Math.round(oy):0)}
__log.push(row)}
if(!end||now-end<900)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()' >/dev/null
ab wait 400 >/dev/null
if [ -n "$SHOT" ]; then
  ab mouse wheel 120 >/dev/null
  for ms in 300 250 150 150 150 200 400 600; do ab wait $ms >/dev/null; ab screenshot "$OUT/${PM}_${LW}_${W}x${H}_$(ab eval 'Math.round(performance.now()-0)').png" >/dev/null; done
else
  ab mouse wheel 120 >/dev/null; ab wait 2600 >/dev/null
fi
ab eval 'JSON.stringify((()=>{const L=__log;const pick=k=>L.find(r=>r.e[k]>0)?.t;const done=k=>L.find(r=>r.e[k]>=0.99)?.t;const arr=L.find(r=>r.f==="1.0000")?.t;const lit0=L.find(r=>+r.lit>0)?.t,lit1=L.find(r=>+r.lit>=0.99)?.t;const hits=L.filter(r=>r.hit.some(h=>h));const runEnd=L.findLast(r=>r.s<0.999)?.t;
return {frames:L.length,p1:[pick(0),done(0)],p2:[pick(1),done(1)],goal:[pick(2),done(2)],lampArrive:arr,lit:[lit0,lit1],sectionEnd:runEnd,collisions:hits.length,firstHit:hits[0]||null}})())'
echo "errors: $(ab errors 2>&1 | head -c 300)"
