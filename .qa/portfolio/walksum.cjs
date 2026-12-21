// walksum.cjs <file> — per walk block: drive count, hook ms range, distinct notes, sections visited, durations set
const fs=require("fs");const L=fs.readFileSync(process.argv[2],"utf8").split("\n");let cur=null;const out=[];
for(const l of L){const m=l.match(/^######## portfolio\/walk\.sh (\d+) (\d+)/);if(m){cur={vp:m[1]+"x"+m[2],drv:0,ms:[],dur:new Set(),notes:new Set(),secs:new Set()};out.push(cur);continue}
 if(l.startsWith("########")){cur=null;continue} if(!cur||!l.startsWith("{"))continue;let o;try{o=JSON.parse(l)}catch{continue}
 if(o.sec)cur.secs.add(o.sec);if(o.note)cur.notes.add(o.note);for(const h of o.hook||[]){cur.drv++;cur.ms.push(h.ms);cur.dur.add(h.dur)}}
for(const c of out){const s=c.ms.sort((a,b)=>a-b);console.log(c.vp,"drives",c.drv,"hook ms",s[0]+"–"+s[s.length-1],"p50",s[s.length>>1],"dur",[...c.dur].join("/"),"notes",c.notes.size,"secs",[...c.secs].join(","))}
