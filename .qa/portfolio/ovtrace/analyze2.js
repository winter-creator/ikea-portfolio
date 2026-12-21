const fs=require('fs');const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const ev=raw.traceEvents||raw;
const tn={};for(const e of ev)if(e.ph==='M'&&e.name==='thread_name')tn[e.pid+':'+e.tid]=e.args.name;
const pn={};for(const e of ev)if(e.ph==='M'&&e.name==='process_name')pn[e.pid]=e.args.name;
const th=e=>(pn[e.pid]||e.pid)+'/'+(tn[e.pid+':'+e.tid]||e.tid);
// PipelineReporter async slices = frame durations
const pr={};for(const e of ev){if(e.name!=='PipelineReporter')continue;const k=e.pid+':'+e.id2?.local+e.id;if(e.ph==='b')pr[k]={ts:e.ts,pid:e.pid,args:e.args};else if(e.ph==='e'&&pr[k]){pr[k].dur=e.ts-pr[k].ts;pr[k].end=e.args}}
const frames=Object.values(pr).filter(f=>f.dur>50000).sort((a,b)=>a.ts-b.ts);
let t0=Infinity;for(const e of ev)if(e.ts>0&&e.ts<t0)t0=e.ts;
console.log('long frames',frames.map(f=>Math.round(f.dur/1000)+'ms@'+Math.round((f.ts-t0)/1000)+' '+pn[f.pid]+' '+JSON.stringify(f.args?.chrome_frame_reporter?.state||'')).join('\n'));
const longest=frames.sort((a,b)=>b.dur-a.dur)[0];if(!longest)process.exit();
const a=longest.ts,b=longest.ts+longest.dur;
const by={};for(const e of ev){if(e.ph!=='X'||e.ts+e.dur<a||e.ts>b)continue;const k=th(e)+' | '+e.name;by[k]=(by[k]||0)+Math.min(e.ts+e.dur,b)-Math.max(e.ts,a)}
console.log('\nwindow',Math.round((a-t0)/1000),'-',Math.round((b-t0)/1000));
Object.entries(by).filter(([,d])=>d>5000).sort((x,y)=>y[1]-x[1]).slice(0,45).forEach(([k,d])=>console.log(String(Math.round(d/1000)).padStart(5),k));
const big=ev.filter(e=>e.ph==='X'&&e.dur>20000&&e.ts+e.dur>=a&&e.ts<=b).map(e=>Math.round(e.dur/1000)+' '+th(e)+' '+e.name+' '+JSON.stringify(e.args||{}).slice(0,160)).slice(0,40);
console.log('\nbig events:\n'+big.join('\n'));
