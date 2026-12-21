const sharp=require('sharp');const k=3.023;const y=+process.argv[2];
(async()=>{const {data,info}=await sharp('src/screen-raw.png').greyscale().raw().toBuffer({resolveWithObject:true});
const Y=Math.round(y*k);let prev=null,start=0;const q=v=>v>=253?'W':v>=246?'f':v>=236?'g':v>=200?'G':'D';
for(let x=0;x<info.width;x++){const v=q(data[Y*info.width+x]);if(v!==prev){if(prev!==null&&(x-start)/k>=0.6)process.stdout.write(`${prev}:${(start/k).toFixed(1)}-${(x/k).toFixed(1)} `);prev=v;start=x}}
console.log(`${prev}:${(start/k).toFixed(1)}-end`)})()
