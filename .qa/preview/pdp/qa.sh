W=$1; H=$2; Q=$3
ab(){ agent-browser --session ppdp$W "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?opt=pdp&$Q" >/dev/null; ab wait 3500 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
G=$(echo "$Q" | grep -o 'grp=[a-z]*' | cut -d= -f2)
ab eval "window.__grp='$G';$(cat qa.js)" >/dev/null
for i in $(seq 1 80); do sleep 3; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done
echo "$W x $H $Q"; echo "$r" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let v=JSON.parse(s);v=typeof v==="string"?JSON.parse(v):v;if(typeof v==="string"){console.log(v);return}for(const x of v)console.log(JSON.stringify(x))})'
