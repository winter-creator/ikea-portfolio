#!/bin/bash
# usage: motion5.sh W H OPT "QUERY..." — per-frame Route Line sampling during the real Showcase → Overview drive (07)
W=$1; H=$2; O=$3; S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
INSTALL='(()=>{const el=document.querySelector(".rx"),path=el.querySelector(".nx__line"),ov=document.querySelector(".sc .ov");window.__s=[];const T0=performance.now();const loop=()=>{const f=+el.dataset.f||0;const sv=path.ownerSVGElement.getBoundingClientRect();const p=path.getPointAtLength(f*path.getTotalLength());__s.push([performance.now(),f,ov.dataset.autoState,sv.top+p.y,innerHeight,el.dataset.goal,Math.round(document.querySelector("[data-ovr]").getBoundingClientRect().top)]);if(performance.now()-T0<9000)requestAnimationFrame(loop)};requestAnimationFrame(loop);return 1})()'
ANALYZE='(()=>{const s=__s,R=Math.round;const i0=s.findIndex(r=>r[2]==="running");let i1=-1;for(let i=i0;i<s.length;i++)if(s[i][2]!=="running"){i1=i;break}const t0=s[i0][0],t1=s[i1][0];const fs=s.findIndex(r=>r[1]>0.002),fe=s.findIndex(r=>r[1]>=0.999),ge=s.findIndex(r=>r[5]==="on");let off=0,offMax=0;for(let i=1;i<s.length;i++){if(s[i][1]>0.002&&s[i][1]<0.999&&s[i][3]>s[i][4]+1){off+=s[i][0]-s[i-1][0];offMax=Math.max(offMax,s[i][3]-s[i][4])}}const at=p=>{const t=t0+(t1-t0)*p;const r=s.find(r=>r[0]>=t);return r?r[1].toFixed(2):"-"};return "drive "+R(t1-t0)+"ms | line start "+(fs<0?"-":(s[fs][0]-t1>=0?"+":"")+R(s[fs][0]-t1))+" (drive "+(fs<0?"-":((s[fs][0]-t0)/(t1-t0)*100).toFixed(0))+"%) | line end "+(fe<0?"-":"+"+R(s[fe][0]-t1))+" | goal on "+(ge<0?"-":"+"+R(s[ge][0]-t1))+" | f@25/50/75/100% "+[.25,.5,.75,1].map(at).join("/")+" | tip off-screen "+R(off)+"ms (max "+R(offMax)+"px)"})()'
for q in $4; do
  ab open "http://localhost:3000/proto/overview/refinement?opt=$O&$q" >/dev/null; ab wait 2600 >/dev/null; ab mouse move $((W/3)) $((H/2)) >/dev/null
  ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 2000 >/dev/null
  ab eval "$INSTALL" >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 5600 >/dev/null
  echo "$O ${W}x$H $q :: $(ab eval "$ANALYZE")"
done
