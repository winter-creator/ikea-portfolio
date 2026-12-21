// cmp.js shot rect(l,t,w,h) y out — live screen (390×844) | original at page y (long capture rows y..y+844) side by side
const sharp=require('sharp');const [shot,rect,y,out]=process.argv.slice(2);const [l,t,w,h]=rect.split(',').map(Number);
(async()=>{const k=818/390;const live=await sharp(shot).extract({left:l,top:t,width:w,height:h}).toBuffer();
const oy=Math.round(+y*k),oh=Math.min(Math.round(844*k),4096-oy);
const orig=await sharp('src/long-raw.png').extract({left:0,top:oy,width:818,height:oh}).resize({width:390}).toBuffer();
const m=await sharp(orig).metadata();
await sharp({create:{width:800,height:844,channels:3,background:'#888'}}).composite([{input:live,left:0,top:0},{input:orig,left:410,top:0}]).png().toFile(out);console.log(out,m.height)})()
