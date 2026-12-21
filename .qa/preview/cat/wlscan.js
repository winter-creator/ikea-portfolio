// scan right-edge columns of the panes rect for bright pixels; args: tag S left top right bottom
const sharp=require("sharp");const [,,T,S,L,Tp,R,B]=process.argv;const s=+S;
(async()=>{for(let i=1;i<=14;i++){const f=`shots/${T}-b${i}.png`;try{const {data,info}=await sharp(f).raw().toBuffer({resolveWithObject:true});
const x1=Math.floor(+R*s);const out=[];for(let x=x1-6;x<=x1+1;x++){let n=0;for(let y=Math.ceil(+Tp*s)+4;y<Math.floor(+B*s)-4;y++){const o=(y*info.width+x)*info.channels;if(data[o]>150&&data[o+1]>150&&data[o+2]>150)n++}out.push(`${x}:${n}`)}
console.log(i,out.join(" "))}catch(e){}}})();
