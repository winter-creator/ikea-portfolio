ab(){ agent-browser --session preg "$@" 2>/dev/null; }
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pdp" >/dev/null; ab wait 4000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "$(cat reg.js)" >/dev/null
for i in $(seq 1 60); do sleep 3; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done
echo "$r" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let v=JSON.parse(s);v=typeof v==="string"?JSON.parse(v):v;if(typeof v==="string")return console.log(v);for(const x of v)console.log(JSON.stringify(x))})'
