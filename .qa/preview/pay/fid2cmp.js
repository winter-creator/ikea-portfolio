// fid2cmp.js rect — compare the live screen (scroll 0 / end) with references built from Figma 69:744 at 1x:
// scroll 0 = page 0–734 + bottom 1059–1169; end (325) = page 0–98 (top chrome) + 423–1059 + bottom 1059–1169
const sharp=require('sharp');const r=JSON.parse(process.argv[2].replace(/([a-z]+):/g,'"$1":'));const P='src/preview-1x.png';
const strip=async(parts)=>{const bufs=[];let y=0;const comp=[];for(const [a,b] of parts){comp.push({input:await sharp(P).extract({left:0,top:a,width:390,height:b-a}).png().toBuffer(),left:0,top:y});y+=b-a}return sharp({create:{width:390,height:y,channels:3,background:'#fff'}}).composite(comp).png().toBuffer()};
const live=f=>sharp(f).extract({left:Math.round(r.left),top:Math.round(r.top),width:Math.round(r.width),height:Math.round(r.height)}).resize(390,844).png().toBuffer();
const bands=async buf=>{const {data,info}=await sharp(buf).greyscale().raw().toBuffer({resolveWithObject:true});const W=info.width;const res=[];let cur=null;
 for(let y=0;y<info.height;y++){let a=1e9,b=-1;for(let x=0;x<W;x++)if(data[y*W+x]<160){a=Math.min(a,x);b=Math.max(b,x)}
  if(b>=0){if(!cur)cur={y0:y,a,b};else{cur.a=Math.min(cur.a,a);cur.b=Math.max(cur.b,b)}cur.y1=y}else if(cur){res.push(cur);cur=null}}
 return res.filter(c=>c.y1-c.y0>=1).map(c=>({y0:c.y0,y1:c.y1+1,x0:c.a,x1:c.b+1}))};
const cmp=async(name,ref,lv)=>{const A=await bands(ref),B=await bands(lv);let worst=0;console.log(`== ${name}: ref y0-y1 x0-x1 | live | dy dx0 dx1`);
 for(const a of A){if(a.y0<50)continue;const b=B.reduce((p,q)=>Math.abs(q.y0-a.y0)<Math.abs((p?.y0??1e9)-a.y0)?q:p,null);const d=b?[b.y0-a.y0,b.x0-a.x0,b.x1-a.x1]:null;if(d)worst=Math.max(worst,Math.abs(d[0]));
  console.log(`${a.y0}-${a.y1} ${a.x0}-${a.x1} | ${b?b.y0+'-'+b.y1+' '+b.x0+'-'+b.x1:'-'} | ${d?d.join(' '):''}`)}console.log(`worst |dy| ${worst}`)};
(async()=>{const ref0=await strip([[0,734],[1059,1169]]),refE=await strip([[0,98],[423,1059],[1059,1169]]);
const l0=await live('shots/fid2-0.png'),lE=await live('shots/fid2-end.png');
await cmp('scroll 0',ref0,l0);await cmp('scroll end',refE,lE);
const before=await sharp('shots/before-1920.png').extract({left:1000,top:118,width:390,height:844}).png().toBuffer();
const lab=async(t)=>Buffer.from(`<svg width="390" height="28"><text x="8" y="20" font-size="16" font-family="sans-serif">${t}</text></svg>`);
await sharp({create:{width:390*5+40,height:872,channels:3,background:'#fff'}}).composite([
 {input:await lab('before (69:556 basis)'),left:0,top:0},{input:before,left:0,top:28},
 {input:await lab('Figma 69:744 @0'),left:400,top:0},{input:ref0,left:400,top:28},
 {input:await lab('after @0'),left:800,top:0},{input:l0,left:800,top:28},
 {input:await lab('Figma 69:744 @end'),left:1200,top:0},{input:refE,left:1200,top:28},
 {input:await lab('after @end (325)'),left:1600,top:0},{input:lE,left:1600,top:28}]).png().toFile('shots/fid2-compare.png');console.log('saved shots/fid2-compare.png')})();
