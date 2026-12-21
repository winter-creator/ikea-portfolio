// Cut PDP assets out of the original To-Be mockups (Figma 61:1606 long capture raw 818 × 4096, k = 818/390; 61:1343
// phone raw 1419 × 2796, 3.023 px per app px, screen at 120/122). Boxes are app px of the long capture. No generation.
const sharp=require('sharp');const OUT='../../../public/preview/pdp/';
const L='src/long-raw.png',k=818/390;
const cuts={
  hero:[0,165,390,245],           // product photo (white ground), 1 of 5 carousel images — the other 4 are unknown
  'ic-3d':[23,470,26,28],          // 3D로 보기 icon
  'ic-ar':[263,470,26,28],         // 공간에서 보기 icon
  'rv-1':[15.5,1030,120.6,124],    // photo reviews (3)
  'rv-2':[143.8,1030,120.6,124],
  'rv-3':[271.6,1030,118.4,124],   // runs to the screen edge (≈ 2 px of it unknown)
  'ic-asm':[16,1236,24,24],        // 조립 서비스 icon
  'svc-2':[318,1234,72,50],        // 2nd service (cut by the screen edge in the original: name/description unknown)
  'ic-ret':[16,1383,24,24],        // 마음을 바꿔도 괜찮아요 icon
  'acc-1':[38,1552,100,60],        // accessory products (card 1)
  'acc-2':[162,1552,100,60],
  'acc-3':[286,1552,77,138],       // 3rd accessory: image + name + price as cut by the card (name partly unknown)
  'rel':[13,1760,364,68],         // related products: images only — names and prices sit under the floating bar in the original (not legible)
};
(async()=>{for(const [n,[x,y,w,h]] of Object.entries(cuts)){await sharp(L).extract({left:Math.round(x*k),top:Math.round(y*k),width:Math.round(w*k),height:Math.round(h*k)}).png().toFile(OUT+n+'.png');console.log(n,Math.round(w*k),Math.round(h*k))}})()
