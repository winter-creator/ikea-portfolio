# manual-scroll probe: wheel during the room demo, reverse, idle → resume. Args: W H
W=${1:-1920}; H=${2:-1080}
ab(){ agent-browser --session pman "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=cat&cly=tab&ctr=slide&cin=intro" >/dev/null; ab wait 3500 >/dev/null
ab eval "$(cat manual/go.js)" >/dev/null; sleep 3
XY=$(ab eval 'const b=document.querySelector(".pvc .ikc-rooms").getBoundingClientRect();(b.left+b.width/2)+" "+(b.top+b.height/2)' | tr -d '"')
ab eval 'window.__y0=scrollY;1' >/dev/null
ab mouse move $XY >/dev/null
ab eval "$(cat manual/rec.js)" >/dev/null
sleep 0.5
ab eval 'window.__m=[];window.__mark=s=>window.__m.push([Math.round(performance.now()),s]);1' >/dev/null
for i in 1 2 3; do ab mouse wheel 100 >/dev/null; done
sleep 0.9
ab mouse wheel -100 >/dev/null; sleep 0.05; ab mouse wheel -100 >/dev/null
sleep 5.5
ab eval 'window.__recOn=false;const r=window.__rec;let back=0,maxJump=0;for(let i=1;i<r.length;i++){const d=r[i].st-r[i-1].st;maxJump=Math.max(maxJump,Math.abs(d))}JSON.stringify({W:innerWidth,dy:scrollY-window.__y0,maxFrameJump:maxJump,rec:r.filter((x,i,a)=>i===0||x.st!==a[i-1].st||x.dot!==a[i-1].dot).map(x=>[x.t,x.st,x.free?1:0,x.dot].join(","))})' | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const v=JSON.parse(JSON.parse(s));console.log("W",v.W,"pageDy",v.dy,"maxFrameJump",v.maxFrameJump);const r=v.rec;let out=[];for(let i=0;i<r.length;i++){if(i%4===0||i===r.length-1)out.push(r[i])}console.log(out.join(" | "))})'
