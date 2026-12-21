(async()=>{const S=document.querySelector('[data-insr]');window.__S=S;const masks={};
for(const img of S.querySelectorAll('.isf-obj img')){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');await img.decode();x.drawImage(img,0,0,512,512);const d=x.getImageData(0,0,512,512).data;const m=new Uint8Array(512*512);for(let i=0;i<m.length;i++){const a=d[i*4+3],l=(d[i*4]+d[i*4+1]+d[i*4+2])/3;m[i]=a>40&&l<235?1:0}masks[img.getAttribute('src')]=m}
window.__M=masks;
const top=()=>S.getBoundingClientRect().top+scrollY,span=()=>S.offsetHeight-innerHeight;
window.__go=(st,lp)=>scrollTo(0,top()+span()*(st+lp)/4);
window.__sleep=ms=>new Promise(r=>setTimeout(r,ms));
const op=e=>{let o=1;for(let n=e;n&&n!==S;n=n.parentElement)o*=+getComputedStyle(n).opacity;return o};
/* static: visible quotes (opacity>.5), pixel coverage of the hero icon, core coverage, quote–quote overlap, text gap, viewport edge */
window.__stat=()=>{const qs=[...S.querySelectorAll('.isf-slot .isf-q')].filter(q=>op(q)>0.5);const who=qs.map(q=>q.querySelector('figcaption').textContent.slice(0,2));
 const hero=S.querySelector('.isf-obj[data-pos=hero] img');if(!hero||!qs.length)return {who};const ir=hero.getBoundingClientRect(),m=__M[hero.getAttribute('src')],sc=512/ir.width;const rs=qs.map(q=>q.getBoundingClientRect());
 let tot=0,cov=0,core=0,ct=0;for(let y=0;y<512;y++)for(let x=0;x<512;x++){if(!m[y*512+x])continue;tot++;const c=x>=154&&x<358&&y>=154&&y<358;if(c)ct++;const px=ir.left+(x+.5)/sc,py=ir.top+(y+.5)/sc;if(rs.some(r=>px>=r.left&&px<r.right&&py>=r.top&&py<r.bottom)){cov++;if(c)core++}}
 let tt=0;for(let a=0;a<rs.length;a++)for(let b=a+1;b<rs.length;b++)tt=Math.max(tt,Math.max(0,Math.min(rs[a].right,rs[b].right)-Math.max(rs[a].left,rs[b].left))*Math.max(0,Math.min(rs[a].bottom,rs[b].bottom)-Math.max(rs[a].top,rs[b].top)));
 const tx=[...S.querySelectorAll('.isf-scene[data-on] .isf-txt')].map(t=>t.getBoundingClientRect())[0];
 return {who,cov:+(100*cov/tot).toFixed(1),core:+(100*core/ct).toFixed(1),tt:Math.round(tt),gap:tx?Math.round(tx.left-Math.max(...rs.map(r=>r.right))):null,edge:Math.round(Math.min(...rs.map(r=>Math.min(r.left,r.top,innerWidth-r.right,innerHeight-r.bottom))))}};
/* transition: worst opacity-weighted overlap of any visible quote with the central 60% box of any visible icon */
window.__core=()=>{const objs=[...S.querySelectorAll('.isf-obj')].map(o=>({r:o.querySelector('img').getBoundingClientRect(),o:op(o)})).filter(o=>o.o>0.1);
 const qs=[...S.querySelectorAll('.isf-slot .isf-q')].map(q=>({r:q.getBoundingClientRect(),o:op(q)})).filter(q=>q.o>0.1);let w=0;
 for(const q of qs)for(const o of objs){const L=o.r.left+o.r.width*.2,R=o.r.right-o.r.width*.2,T=o.r.top+o.r.height*.2,B=o.r.bottom-o.r.height*.2;const a=Math.max(0,Math.min(q.r.right,R)-Math.max(q.r.left,L))*Math.max(0,Math.min(q.r.bottom,B)-Math.max(q.r.top,T));w=Math.max(w,a/((R-L)*(B-T))*Math.min(q.o,o.o))}
 return {n:qs.length,w:+(100*w).toFixed(1)}};
window.__nav=()=>S.querySelectorAll('button,a,[role=group],[class*=dots],[class*=pagin]').length;
return 'ready'})()
