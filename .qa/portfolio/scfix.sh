# scfix.sh W H — cold first Showcase drive with the fix (fresh browser), then rest-state pixels with / without the
# spotlight layer (will-change) for a visual identity check. Shots: shots/scfix-<W>-{wc,auto}.png
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
W=${1:-1536}; H=${2:-730}
ab set media light no-preference >/dev/null; ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 6000 >/dev/null
echo "== fix $W x $H"; ab eval "window.__once=1;$(cat scfirst.js)" >/dev/null; await_res 40 | head -1 | cut -c1-260
ab eval 'getComputedStyle(document.querySelector(".sc-b"),"::after").willChange'
ab wait 1500 >/dev/null; ab screenshot "$(pwd)/shots/scfix-$W-wc.png" >/dev/null
ab eval 'const s=document.createElement("style");s.textContent=".sc-b::after{will-change:auto!important}";document.head.append(s);1' >/dev/null
ab wait 1200 >/dev/null; ab screenshot "$(pwd)/shots/scfix-$W-auto.png" >/dev/null
node -e '
const sharp=require("sharp");(async()=>{const l=f=>sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true});
const a=await l(process.argv[1]),b=await l(process.argv[2]);let n=0,mx=0;for(let i=0;i<a.data.length;i++){const d=Math.abs(a.data[i]-b.data[i]);if(d>mx)mx=d;if(d>2)n++}
console.log("pixel diff: channels >2 =",n,"max",mx,"of",a.data.length)})()' "$(pwd)/shots/scfix-$W-wc.png" "$(pwd)/shots/scfix-$W-auto.png"
