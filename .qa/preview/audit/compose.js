// compose.js TAG — per part: [Figma window | live] at each captured inner scroll; Figma window = frame crop at the same
// page offset (fixed chrome not modelled: top bar / bottom bars are taken from the live layout's fixed regions)
const sharp=require('sharp');const fs=require('fs');const TAG=process.argv[2]||'now';
const txt=fs.readFileSync(`shots/cap-${TAG}.txt`,'utf8').split('\n');
const info={};let cur;for(const l of txt){let m=l.match(/^(\w+) max=(\d+) rect=(.*)$/);if(m){cur=m[1];info[cur]={max:+m[2],rect:JSON.parse(m[3].replace(/([a-z]+):/g,'"$1":')),st:{}};continue}m=l.match(/^(\w+) ([\d.]+) st=(\d+)/);if(m)info[m[1]].st[m[2]]=+m[3]}
const FIG={main:'fig/main.png',cat:'fig/cat1.png',plp:'fig/plp.png',pdp:'fig/pdp.png',pay:'fig/pay.png'};
(async()=>{for(const [k,v] of Object.entries(info)){const r=v.rect;const meta=await sharp(FIG[k]).metadata();const tiles=[];
 for(const f of ['0','0.5','1']){const st=Math.round(v.max*+f);const live=await sharp(`shots/${k}-${TAG}-${f}.png`).extract({left:Math.round(r.left),top:Math.round(r.top),width:Math.round(r.width),height:Math.round(r.height)}).resize(390,844).png().toBuffer();
  const top=Math.min(st,meta.height-844);const fig=await sharp(FIG[k]).extract({left:0,top:Math.max(0,top),width:390,height:844}).png().toBuffer();
  tiles.push(fig,live)}
 const comp=tiles.map((b,i)=>({input:b,left:i*400,top:0}));
 await sharp({create:{width:400*tiles.length,height:844,channels:3,background:'#e33'}}).composite(comp).png().toFile(`shots/cmp-${k}-${TAG}.png`);
 await sharp(`shots/cmp-${k}-${TAG}.png`).resize({width:1800}).toFile(`shots/cmp-${k}-${TAG}-s.png`);console.log(k,'scrolls',JSON.stringify(v.st))}})();
