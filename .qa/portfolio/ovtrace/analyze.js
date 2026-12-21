// analyze.js trace.json — find long main-thread gaps / tasks and break down by event name per thread inside them
const fs=require('fs');const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const ev=raw.traceEvents||raw;
const tn={};for(const e of ev)if(e.ph==='M'&&e.name==='thread_name')tn[e.pid+':'+e.tid]=e.args.name;
const pn={};for(const e of ev)if(e.ph==='M'&&e.name==='process_name')pn[e.pid]=e.args.name;
const main=Object.entries(tn).filter(([,n])=>n==='CrRendererMain').map(([k])=>k);
// pick renderer main with most events
const cnt={};for(const e of ev){const k=e.pid+':'+e.tid;if(main.includes(k))cnt[k]=(cnt[k]||0)+1}
const M=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];const [mp]=M.split(':');
// frames: BeginFrame / DrawFrame on compositor ; use main-thread top-level tasks (RunTask / ThreadControllerImpl::RunTask) > 50ms
const top=ev.filter(e=>e.pid+':'+e.tid===M&&e.ph==='X'&&(e.name==='RunTask'||e.name==='ThreadControllerImpl::RunTask')&&e.dur>40000).sort((a,b)=>b.dur-a.dur).slice(0,6);
console.log('renderer main',M,'long tasks',top.map(t=>Math.round(t.dur/1000)+'ms@'+Math.round(t.ts/1000)));
const W=parseFloat(process.argv[3]||'0');
for(const t of top.slice(0,3)){const a=t.ts,b=t.ts+t.dur;console.log('\n### task',Math.round(t.dur/1000),'ms');
 const by={};for(const e of ev){if(e.ph!=='X'||e.ts<a-1000||e.ts>b)continue;const th=(pn[e.pid]||e.pid)+'/'+(tn[e.pid+':'+e.tid]||e.tid);const k=th+' | '+e.name;by[k]=(by[k]||0)+(e.dur||0)}
 Object.entries(by).filter(([,d])=>d>4000).sort((x,y)=>y[1]-x[1]).slice(0,40).forEach(([k,d])=>console.log(String(Math.round(d/1000)).padStart(5),k));
 // JS functions
 const fn=ev.filter(e=>e.pid+':'+e.tid===M&&e.ph==='X'&&e.ts>=a&&e.ts<=b&&(e.name==='FunctionCall'||e.name==='EvaluateScript'||e.name==='v8.compile'||e.name==='TimerFire'||e.name==='FireAnimationFrame'||e.name==='EventDispatch')).map(e=>e.name+' '+Math.round(e.dur/1000)+' '+JSON.stringify(e.args&&e.args.data?{f:e.args.data.functionName,u:(e.args.data.url||'').split('/').pop(),t:e.args.data.type}:{}));
 console.log('main js:',fn.filter(s=>+s.split(' ')[1]>2).slice(0,10).join(' ; '));
 const dec=ev.filter(e=>e.ph==='X'&&e.ts>=a-1000&&e.ts<=b&&/Decode/i.test(e.name)).map(e=>e.name+' '+Math.round(e.dur/1000)+' '+((e.args&&e.args.data&&e.args.data.url)||'').split('/').pop());
 console.log('decodes:',dec.slice(0,12).join(' ; '));
}
// all frames > 50ms from PipelineReporter / or compositor
