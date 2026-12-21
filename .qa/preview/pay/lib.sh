# shared helpers for the Payment QA (sourced; runs inside .qa/run.sh only)
ab(){ agent-browser "$@" 2>/dev/null; }
URL="http://localhost:3000/proto/preview/refinement?opt=pay"
open_pay(){ ab set viewport $1 $2 >/dev/null; ab open "$URL&$3" >/dev/null; ab wait 4000 >/dev/null; ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null; }
await_res(){ local r; for i in $(seq 1 ${1:-80}); do sleep 3; r=$(ab eval 'window.__res'); [ "$r" != "null" ] && break; done; echo "$r" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let v=JSON.parse(s);v=typeof v==="string"&&v[0]!=="E"?JSON.parse(v):v;if(typeof v==="string")return console.log(v);if(!Array.isArray(v))return console.log(JSON.stringify(v));for(const x of v)console.log(JSON.stringify(x))})'; }
