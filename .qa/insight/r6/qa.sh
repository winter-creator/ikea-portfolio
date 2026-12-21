# args: W H → per stage (0–3) × lp .1/.5/.9: visible toasts, icon coverage (all / core), toast–toast overlap, text gap, edge; nav UI count; screenshot at lp .5
W=$1; H=$2
ab(){ agent-browser --session inQ6 "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=jh&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
ab eval "(async()=>{const S=document.querySelector('[data-insr]');window.__S=S;const masks={};for(const img of S.querySelectorAll('.inj-obj img')){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');await img.decode();x.drawImage(img,0,0,512,512);const d=x.getImageData(0,0,512,512).data;const m=new Uint8Array(512*512);for(let i=0;i<m.length;i++){const a=d[i*4+3],l=(d[i*4]+d[i*4+1]+d[i*4+2])/3;m[i]=a>40&&l<235?1:0}masks[img.getAttribute('src')]=m}window.__M=masks;return 1})()" >/dev/null
ab eval "JSON.stringify({nav:__S.querySelectorAll('button,[role=group],.injp-dots,.injh-dots').length})" | tr -d '"\\'
for st in 0 1 2 3; do
  ab eval "(async()=>{const S=__S;const top=S.getBoundingClientRect().top+scrollY;const span=S.offsetHeight-innerHeight;const go=async lp=>{scrollTo(0,top+span*($st+lp)/4);await new Promise(r=>setTimeout(r,250))};
  await go(0.5);await new Promise(r=>setTimeout(r,1500));const res=[];
  for(const lp of [0.1,0.5,0.9]){await go(lp);await new Promise(r=>setTimeout(r,200));
   const ts=[...S.querySelectorAll('.inx-toast')].filter(t=>+getComputedStyle(t).opacity>0.5);const who=ts.map(t=>t.querySelector('figcaption').textContent.slice(0,2));
   if(!ts.length){res.push('lp'+lp+':none');continue}
   const img=S.querySelector('.inj-obj[data-pos=hero] img');const ir=img.getBoundingClientRect();const m=__M[img.getAttribute('src')];const sc=512/ir.width;
   const rs=ts.map(t=>t.getBoundingClientRect());let tot=0,cov=0,core=0,coreTot=0;
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){if(!m[y*512+x])continue;tot++;const inC=x>=154&&x<358&&y>=154&&y<358;if(inC)coreTot++;const px=ir.left+(x+.5)/sc,py=ir.top+(y+.5)/sc;if(rs.some(r=>px>=r.left&&px<r.right&&py>=r.top&&py<r.bottom)){cov++;if(inC)core++}}
   let tt=0;for(let a=0;a<rs.length;a++)for(let b=a+1;b<rs.length;b++){const ix=Math.max(0,Math.min(rs[a].right,rs[b].right)-Math.max(rs[a].left,rs[b].left)),iy=Math.max(0,Math.min(rs[a].bottom,rs[b].bottom)-Math.max(rs[a].top,rs[b].top));tt=Math.max(tt,Math.round(ix*iy))}
   const txt=S.querySelector('.inj-scene[data-on] .inj-txt').getBoundingClientRect();
   res.push('lp'+lp+':'+who.join('+')+' cov'+(100*cov/tot).toFixed(1)+'% core'+(100*core/coreTot).toFixed(1)+'% tt'+tt+'px gap'+Math.round(txt.left-Math.max(...rs.map(r=>r.right)))+' edge'+Math.round(Math.min(...rs.map(r=>Math.min(r.left,r.top,innerWidth-r.right,innerHeight-r.bottom)))))}
  await go(0.5);await new Promise(r=>setTimeout(r,900));return '$W s$st '+res.join(' | ')})()" | tr -d '"'
  ab screenshot "r6/jh-$W-s$st.png" >/dev/null
done
