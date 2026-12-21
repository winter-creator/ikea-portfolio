# args: W H → for stages 1–3 × toasts P1–P5 × scroll depth (lp .1/.5/.9): icon pixel coverage, core coverage, text gap, overflow; screenshot at lp .5
W=$1; H=$2
ab(){ agent-browser --session inC "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=jh&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
ab eval "(async()=>{const S=document.querySelector('[data-insr]');window.__S=S;const masks={};for(const img of S.querySelectorAll('.inj-obj img')){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');await img.decode();x.drawImage(img,0,0,512,512);const d=x.getImageData(0,0,512,512).data;const m=new Uint8Array(512*512);for(let i=0;i<m.length;i++){const a=d[i*4+3],l=(d[i*4]+d[i*4+1]+d[i*4+2])/3;m[i]=a>40&&l<235?1:0}masks[img.getAttribute('src')]=m}window.__M=masks;return Object.keys(masks).length})()" >/dev/null
for st in 1 2 3; do for k in 0 1 2 3 4; do
  ab eval "(async()=>{const S=__S;const top=S.getBoundingClientRect().top+scrollY;const span=S.offsetHeight-innerHeight;const go=async lp=>{scrollTo(0,top+span*($st+lp)/4);await new Promise(r=>setTimeout(r,250))};
  await go(0.5);await new Promise(r=>setTimeout(r,1300));const L=S.querySelectorAll('.injh-voices')[$st-1];L.querySelector('.injh-b[data-s=cur] .injh-dots').children[$k].click();await new Promise(r=>setTimeout(r,900));
  const res=[];for(const lp of [0.1,0.5,0.9]){await go(lp);await new Promise(r=>setTimeout(r,200));
   const img=S.querySelector('.inj-obj[data-pos=hero] img');const ir=img.getBoundingClientRect();const m=__M[img.getAttribute('src')];
   const t=L.querySelector('.injh-b[data-s=cur] .inx-toast');const tr=t.getBoundingClientRect();const sc=512/ir.width;
   const x0=Math.max(0,Math.floor((tr.left-ir.left)*sc)),x1=Math.min(512,Math.ceil((tr.right-ir.left)*sc)),y0=Math.max(0,Math.floor((tr.top-ir.top)*sc)),y1=Math.min(512,Math.ceil((tr.bottom-ir.top)*sc));
   let tot=0,cov=0,core=0,coreTot=0;for(let y=0;y<512;y++)for(let x=0;x<512;x++){const v=m[y*512+x];if(!v)continue;tot++;const inC=x>=154&&x<358&&y>=154&&y<358;if(inC)coreTot++;if(x>=x0&&x<x1&&y>=y0&&y<y1){cov++;if(inC)core++}}
   const txt=[...S.querySelectorAll('.inj-scene[data-on] .inj-txt')][0].getBoundingClientRect();
   res.push({lp,cov:+(100*cov/tot).toFixed(1),core:+(100*core/coreTot).toFixed(1),gap:Math.round(txt.left-tr.right),edge:Math.round(Math.min(tr.left,tr.top,innerWidth-tr.right,innerHeight-tr.bottom))})}
  await go(0.5);await new Promise(r=>setTimeout(r,300));
  const n=[...S.querySelectorAll('.injh-b')].filter(b=>+getComputedStyle(b).opacity>0.5&&+getComputedStyle(b.parentElement).opacity>0.5).length;
  return '$W s$st P'+($k+1)+' vis='+n+' '+res.map(r=>'lp'+r.lp+':cov'+r.cov+'%/core'+r.core+'%/gap'+r.gap+'/edge'+r.edge).join('  ')})()" | tr -d '"'
  ab screenshot "r5/jh-$W-s$st-P$((k+1)).png" >/dev/null
done; done
