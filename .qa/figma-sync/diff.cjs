const sharp = require('sharp');
const pairs = process.argv.slice(2);
(async()=>{ for (const n of pairs){
  const load = f => sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const a = await load(`web_${n}.png`), b = await load(`fig_${n}.png`);
  const W=a.info.width,H=a.info.height; if (W!==b.info.width||H!==b.info.height){console.log(n,'size mismatch',W,H,b.info.width,b.info.height);continue;}
  const out = Buffer.alloc(W*H*3); let sum=0, c8=0, c32=0, c64=0; const band={};
  const bands=[['heading',0,130],['upper',130,540],['lower',540,1080]];
  for (let y=0;y<H;y++) for (let x=0;x<W;x++){ const i=(y*W+x)*3; let m=0;
    for (let c=0;c<3;c++){ const d=Math.abs(a.data[i+c]-b.data[i+c]); sum+=d; if(d>m)m=d; }
    if(m>8)c8++; if(m>32)c32++; if(m>64)c64++;
    const v=Math.min(255,m*4); out[i]=v; out[i+1]=v>0?0:a.data[i+1]>>2; out[i+2]=0; }
  const N=W*H; 
  const px=(img,x,y)=>{const i=(y*W+x)*3;return [img.data[i],img.data[i+1],img.data[i+2]].join(',')};
  await sharp(out,{raw:{width:W,height:H,channels:3}}).png().toFile(`diff_${n}.png`);
  console.log(`${n}: meanAbs/ch ${(sum/N/3).toFixed(3)} | px>8 ${(c8/N*100).toFixed(2)}% | px>32 ${(c32/N*100).toFixed(2)}% | px>64 ${(c64/N*100).toFixed(2)}% | bg(5,5) web ${px(a,5,5)} fig ${px(b,5,5)} | (5,1075) web ${px(a,5,1075)} fig ${px(b,5,1075)}`);
}})();
