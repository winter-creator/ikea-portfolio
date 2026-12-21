const sharp=require('sharp');
const [n,...regs]=process.argv.slice(2);
(async()=>{for(const src of ['web','fig']){const {data,info}=await sharp(`${src}_${n}.png`).removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width;
 const out=[];for(const r of regs){const [x0,y0,x1,y1,th]=r.split(',').map(Number);const bg=[0,1,2].map(c=>data[(y0*W+x0)*3+c]);let a=1e9,b=1e9,c=-1,d=-1;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*3;let m=0;for(let k=0;k<3;k++)m=Math.max(m,Math.abs(data[i+k]-bg[k]));if(m>th){if(x<a)a=x;if(y<b)b=y;if(x>c)c=x;if(y>d)d=y;}}
  out.push(`[${a},${b} → ${c},${d}] ${c-a+1}×${d-b+1}`);}
 console.log(src.padEnd(4),out.join('  '));}})();
