// ink bands of the long PDP capture (raw 818 × 4096, k = 818/390 px per app px): rows with non-white pixels, per x-range
const sharp=require('sharp');const [f,x0,x1]=[process.argv[2],+process.argv[3]||0,+process.argv[4]||390];
(async()=>{const {data,info}=await sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,H=info.height,k=W/390;
const ink=y=>{let n=0;for(let x=Math.round(x0*k);x<Math.round(x1*k);x++){const i=(y*W+x)*3;if(data[i]<235||data[i+1]<235||data[i+2]<235)n++}return n};
let s=-1,out=[];for(let y=0;y<H;y++){const v=ink(y)>0;if(v&&s<0)s=y;if(!v&&s>=0){out.push([+(s/k).toFixed(1),+(y/k).toFixed(1)]);s=-1}}
console.log(out.map(b=>b.join('–')).join('  '))})()
