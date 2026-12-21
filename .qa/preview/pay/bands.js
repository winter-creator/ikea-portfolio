// bands.js x0 x1 [thr] — ink row bands (app px) of the payment screen between x0..x1 (app px), with x extents
const sharp=require('sharp');const k=3.023;const [x0,x1,thr=150]=process.argv.slice(2).map(Number);
(async()=>{const {data,info}=await sharp('src/screen-raw.png').greyscale().raw().toBuffer({resolveWithObject:true});
const W=info.width,H=info.height;const X0=Math.round(x0*k),X1=Math.round(x1*k);let cur=null;const out=[];
for(let y=0;y<H;y++){let a=1e9,b=-1;for(let x=X0;x<X1;x++)if(data[y*W+x]<thr){a=Math.min(a,x);b=Math.max(b,x)}
 if(b>=0){if(!cur)cur={y0:y,a,b};else{cur.a=Math.min(cur.a,a);cur.b=Math.max(cur.b,b)}cur.y1=y}else if(cur){out.push(cur);cur=null}}
for(const c of out){const h=(c.y1-c.y0+1)/k;if(h<1.2)continue;console.log(`y ${(c.y0/k).toFixed(1)}–${((c.y1+1)/k).toFixed(1)} (h ${h.toFixed(1)})  x ${(c.a/k).toFixed(1)}–${((c.b+1)/k).toFixed(1)}`)}})()
