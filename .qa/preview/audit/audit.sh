# audit.sh W H — Figma text specs vs computed styles for all 5 Preview parts (refinement ?opt=pay chain)
cd "$(dirname "$0")/../pay" && . ./lib.sh; cd ../audit
W=${1:-1920}; H=${2:-1080}
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pay" >/dev/null; sleep 4
FIG=$(node -e "const a=require('./figma-pay-cat.json'),b=require('./figma-plp-pdp-main.json');process.stdout.write(JSON.stringify({...a,...b}))")
ab eval "window.__FIG=$FIG;1" >/dev/null
ab eval "$(cat audit.js)" >/dev/null; sleep 3
for i in 1 2 3 4 5 6 7 8 9 10; do R=$(ab eval 'window.__res'); [ "$R" != "null" ] && break; sleep 1; done
echo "$R" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{let j=JSON.parse(s);if(typeof j==='string')j=JSON.parse(j);for(const [k,v] of Object.entries(j)){console.log('== '+k);if(Array.isArray(v))v.forEach(r=>console.log(typeof r==='object'?JSON.stringify(r):r));else console.log(JSON.stringify(v))}})"
