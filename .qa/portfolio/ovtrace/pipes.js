const fs=require('fs');const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const ev=raw.traceEvents||raw;
let t0=Infinity;for(const e of ev)if(e.ts>0&&e.ts<t0)t0=e.ts;
const p=ev.filter(e=>e.ph==='X'&&/CreatePipeline|CompileShader|ShaderModule.*Compile|GrGLProgramBuilder|Graphite.*Pipeline/i.test(e.name));
const byName={};for(const e of p){const l=(e.args&&e.args.label)||'';if(e.name.includes('CreatePipeline'))console.log(String(Math.round(e.dur/1000)).padStart(4)+'ms @'+Math.round((e.ts-t0)/1000)+' '+l.slice(0,170));byName[e.name]=(byName[e.name]||0)+e.dur}
console.log(Object.entries(byName).map(([k,v])=>k+' '+Math.round(v/1000)).join(' | '));
// waits on main GPU thread
const w=ev.filter(e=>e.ph==='X'&&/DoEndRasterCHROMIUM::Flush/.test(e.name)&&e.dur>10000).map(e=>Math.round(e.dur/1000)+'@'+Math.round((e.ts-t0)/1000));console.log('flush waits >10ms',w.join(' '));
