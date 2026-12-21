// fidcmp.js shot rectJSON out — crop the live screen, scale to 390 × 844 app px, compare ink rows with the original
const sharp=require('sharp');const [shot,rect,out]=process.argv.slice(2);const r=JSON.parse(rect.replace(/([a-z]+):/g,"\"$1\":"));
(async()=>{const m=await sharp(shot).metadata();const dpr=m.width/ (r.vw||1920);
const live=await sharp(shot).extract({left:Math.round(r.left),top:Math.round(r.top),width:Math.round(r.width),height:Math.round(r.height)}).resize(780,1688).png().toBuffer();
const orig=await sharp('src/screen-raw.png').resize(780,1688).png().toBuffer();
await sharp({create:{width:1580,height:1688,channels:3,background:'#fff'}}).composite([{input:orig,left:0,top:0},{input:live,left:800,top:0}]).png().toFile(out);
const bands=async buf=>{const {data,info}=await sharp(buf).greyscale().raw().toBuffer({resolveWithObject:true});const W=info.width;const res=[];let cur=null;
 for(let y=0;y<info.height;y++){let a=1e9,b=-1;for(let x=0;x<W;x++)if(data[y*W+x]<150){a=Math.min(a,x);b=Math.max(b,x)}
  if(b>=0){if(!cur)cur={y0:y,a,b};else{cur.a=Math.min(cur.a,a);cur.b=Math.max(cur.b,b)}cur.y1=y}else if(cur){res.push(cur);cur=null}}
 return res.filter(c=>c.y1-c.y0>=2).map(c=>({y0:c.y0/2,y1:(c.y1+1)/2,x0:c.a/2,x1:(c.b+1)/2}))};
const A=await bands(orig),B=await bands(live);const f=v=>v.toFixed(1).padStart(6);
console.log('original y0–y1 x0–x1        | live y0–y1 x0–x1          | dy0 dx0 dx1');
for(const a of A){const b=B.reduce((p,q)=>Math.abs(q.y0-a.y0)<Math.abs((p?.y0??1e9)-a.y0)?q:p,null);
 console.log(`${f(a.y0)}${f(a.y1)} ${f(a.x0)}${f(a.x1)} | ${b?f(b.y0)+f(b.y1)+' '+f(b.x0)+f(b.x1):'-'} | ${b?[(b.y0-a.y0),(b.x0-a.x0),(b.x1-a.x1)].map(v=>v.toFixed(1)).join(' '):''}`)}
})()
