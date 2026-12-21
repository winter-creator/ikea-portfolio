// Cut Payment assets out of the original To-Be phone (Figma 62:79 raw 1419 × 2796, 3.023 px per app px, screen at
// 120/122 → src/screen-raw.png). Boxes are app px of the screen. No generation; everything else is set live.
const sharp=require('sharp');const OUT='../../../public/preview/pay/';const k=3.023;
const cuts={
  bed:[100,152,190,124], // product photo inside the white product card (ink 118–272 × 165–262)
};
(async()=>{for(const [n,[x,y,w,h]] of Object.entries(cuts)){await sharp('src/screen-raw.png').extract({left:Math.round(x*k),top:Math.round(y*k),width:Math.round(w*k),height:Math.round(h*k)}).png().toFile(OUT+n+'.png');console.log(n,Math.round(w*k),Math.round(h*k))}})()
