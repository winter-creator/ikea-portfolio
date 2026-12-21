// col.js x — runs of grey level along a vertical line at app x (value buckets), to find boxes/fills/borders
const sharp=require('sharp');const k=3.023;const x=+process.argv[2];const yr=(process.argv[3]||'90,844').split(',').map(Number);
(async()=>{const {data,info}=await sharp('src/screen-raw.png').greyscale().raw().toBuffer({resolveWithObject:true});
const X=Math.round(x*k);let prev=null,start=0;const q=v=>v>=253?'W':v>=246?'f':v>=236?'g':v>=200?'G':'D';
for(let y=Math.round(yr[0]*k);y<Math.round(yr[1]*k);y++){const v=q(data[y*info.width+X]);if(v!==prev){if(prev!==null&&(y-start)/k>=0.6)process.stdout.write(`${prev}:${(start/k).toFixed(1)}-${(y/k).toFixed(1)} `);prev=v;start=y}}
console.log(`${prev}:${(start/k).toFixed(1)}-end`)})()
