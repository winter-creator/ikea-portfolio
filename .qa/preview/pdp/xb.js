// x ink bands within app-y range [y0,y1] of the long capture; threshold t
const sharp=require('sharp');const [f,y0,y1,t]=[process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5]||235];
(async()=>{const {data,info}=await sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,k=W/390;
const col=x=>{for(let y=Math.round(y0*k);y<Math.round(y1*k);y++){const i=(y*W+x)*3;if(data[i]<t||data[i+1]<t||data[i+2]<t)return true}return false};
let s=-1,out=[];for(let x=0;x<W;x++){const v=col(x);if(v&&s<0)s=x;if(!v&&s>=0){out.push([+(s/k).toFixed(1),+(x/k).toFixed(1)]);s=-1}}if(s>=0)out.push([+(s/k).toFixed(1),390]);
console.log(`${y0}-${y1}:`,out.filter(b=>b[1]-b[0]>1.5).map(b=>b.join('–')).join('  '))})()
