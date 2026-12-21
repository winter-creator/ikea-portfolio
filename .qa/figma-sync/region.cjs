const sharp=require('sharp');
(async()=>{for(const a of process.argv.slice(2)){const [n,y0,y1,label]=a.split(':');
 const L=async f=>(await sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true}));
 const A=await L(`web_${n}.png`),B=await L(`fig_${n}.png`);const W=A.info.width;let s=0,c8=0,c32=0,N=0;
 for(let y=+y0;y<+y1;y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;let m=0;for(let k=0;k<3;k++){const d=Math.abs(A.data[i+k]-B.data[i+k]);s+=d;m=Math.max(m,d)}N++;if(m>8)c8++;if(m>32)c32++;}
 console.log(`${n} ${label} y${y0}-${y1}: meanAbs/ch ${(s/N/3).toFixed(2)} px>8 ${(c8/N*100).toFixed(2)}% px>32 ${(c32/N*100).toFixed(2)}%`)}})();
