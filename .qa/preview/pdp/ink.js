// ink.js cmp.png — ink bbox (app px) of named regions in the live (left) and original (right, x+410) halves
const sharp=require('sharp');const f=process.argv[2];const R=JSON.parse(process.argv[3]);
(async()=>{const {data,info}=await sharp(f).greyscale().raw().toBuffer({resolveWithObject:true});
const bb=(x0,y0,x1,y1)=>{let a=[1e9,1e9,-1,-1];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(data[y*info.width+x]<140){a=[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)]}return a};
for(const [n,[x0,y0,x1,y1]] of Object.entries(R)){const l=bb(x0,y0,x1,y1),o=bb(x0+410,y0,x1+410,y1);console.log(n,'live',l.join(','),'orig',o.map((v,i)=>i%2?v:v-410).join(','),'dy',l[1]-o[1],'dx',l[0]-(o[0]-410),'dw',(l[2]-l[0])-(o[2]-o[0]))}})()
