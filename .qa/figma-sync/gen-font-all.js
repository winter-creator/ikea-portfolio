// gen-font-all.js [mcp|plugin] [apply] — one script for all 10 Live Devices (2026-12-21). Same matching and restore as
// gen-font.js: (normalized text 18 chars, font size) → Pretendard + web weight, line-height, letter-spacing, alignment.
// mcp: body for use_figma (top-level await/return). plugin: code.js for a local development plugin run in the Figma
// desktop app, where fonts installed on the PC are available (the MCP session only has Figma's hosted fonts).
// Dry run unless "apply". Apply refuses to start unless every needed Pretendard style is available; nothing is replaced
// by another font. Only TEXT nodes inside the 10 Live Device frames are touched.
const runs = require("./runs.json");
const [target = "mcp", mode] = process.argv.slice(2);
const DEV = ["102:130", "102:615", "102:1019", "102:1361", "102:1703", "102:2344", "102:2867", "102:3397", "102:3930", "102:4394"];
const norm = (s) => s.replace(/\s+/g, " ").trim().slice(0, 18);
const px = (v) => (v == null || v === "normal" ? null : Math.round(parseFloat(v) * 100) / 100);
const ta = (v) => (v === "center" ? "CENTER" : v === "right" || v === "end" ? "RIGHT" : v === "justify" ? "JUSTIFIED" : "LEFT");
const R = DEV.map((_, i) => runs[i].runs.filter((r) => r.fam && /pretendard/i.test(r.fam)).map((r) => [norm(r.t), +r.fw, px(r.fs), px(r.lh), px(r.ls) ?? 0, ta(r.ta)]));
const U = [...new Set(R.flat().map((r) => JSON.stringify(r)))];
const IX = R.map((rows) => rows.map((r) => U.indexOf(JSON.stringify(r))));
const body = `const APPLY=${target === "plugin" ? "figma.command==='apply'" : mode === "apply"};const DEV=${JSON.stringify(DEV)};const U=[${U.join(",")}];const RR=${JSON.stringify(IX)}.map(a=>a.map(i=>U[i]));
const page=await figma.getNodeByIdAsync('95:646');if(!page||page.type!=='PAGE')return{err:'page 95:646 not found'};await figma.setCurrentPageAsync(page);
const fams=(await figma.listAvailableFontsAsync()).filter(f=>f.fontName.family==='Pretendard').map(f=>f.fontName.style);
const W={100:'Thin',200:'ExtraLight',300:'Light',400:'Regular',500:'Medium',600:'SemiBold',700:'Bold',800:'ExtraBold',900:'Black'};
const need=[...new Set(RR.flat().map(r=>W[r[1]]))];const lack=need.filter(s=>!fams.includes(s));
if(APPLY&&lack.length)return{err:'Pretendard styles missing — nothing changed',pretendardStyles:fams,lack};
if(APPLY&&typeof figma.saveVersionHistoryAsync==='function')await figma.saveVersionHistoryAsync('Before Live Device Pretendard restore');
const norm=s=>s.replace(/\\uFFFD+/g,'\\uFFFD').replace(/\\s+/g,' ').trim().slice(0,18);const out=[];const mutated=[];
const EX=[["example@email.com",500,14,16.8,-0.28,"LEFT"],["도로명, 지번, 건물명 검색",500,14,16.8,-0.28,"LEFT"],["상세 주소",500,14,16.8,-0.28,"LEFT"],["놀이\\uFFFD트",500,13,15.6,-0.56,"LEFT"]];
const G=new Map(),T=new Map();const add=(M,k,r)=>{if(!M.has(k))M.set(k,[]);M.get(k).push(r);};for(const r of [...RR.flat(),...EX]){add(G,r[0]+'|'+r[2],r);add(T,r[0],r);}
// among candidates with the same text and size, the row closest to the node's own line-height / letter-spacing / alignment
const score=(t,r,sc)=>{if(t.fontSize===figma.mixed)return 0;let d=0;const lh=r[3]==null?null:r[3]*sc;
 if(t.lineHeight!==figma.mixed)d+=t.lineHeight.unit==='PIXELS'&&lh!=null?Math.abs(t.lineHeight.value-lh):(t.lineHeight.unit==='AUTO'&&lh==null?0:5);
 if(t.letterSpacing!==figma.mixed)d+=Math.abs(t.letterSpacing.value-r[4]*sc)*10;if(t.textAlignHorizontal!==r[5])d+=5;return d;};
const best=(t,L,sc)=>L.reduce((m,r)=>score(t,r,sc)<score(t,m,sc)?r:m,L[0]);
const pick=(q,t,txt,fs)=>{const k=norm(txt)+'|'+Math.round(fs*100)/100;const L=q&&q.get(k);
 if(L&&L.length){const r=best(t,L,1);L.splice(L.indexOf(r),1);return{r,how:'dev',sc:1};}
 if(G.has(k))return{r:best(t,G.get(k),1),how:'global',sc:1};const C=T.get(norm(txt));
 if(C){const c=C.map(r=>({r,sc:fs/r[2]})).filter(o=>o.sc>0.5&&o.sc<1.5);if(c.length){const o=c.reduce((m,o)=>score(t,o.r,o.sc)<score(t,m.r,m.sc)?o:m,c[0]);return{r:o.r,how:'scaled',sc:o.sc};}}return null;};
const lhOf=(r,sc)=>r[3]==null?{unit:'AUTO'}:{unit:'PIXELS',value:Math.round(r[3]*sc*100)/100};
for(let i=0;i<DEV.length;i++){const d=await figma.getNodeByIdAsync(DEV[i]);
 if(!d||d.type!=='FRAME'||!d.name.startsWith('Live Device')){out.push({dev:DEV[i],err:'device not found'});continue;}
 const q=new Map();for(const r of RR[i]){const k=r[0]+'|'+r[2];if(!q.has(k))q.set(k,[]);q.get(k).push(r);}
 const texts=d.findAllWithCriteria({types:['TEXT']});let ok=0;const miss=[],w={},how={},diffIds=[];
 for(const t of texts){
  // one plan per style run: a node with mixed sizes is split by size (e.g. ₩ 16 + 139,900 18)
  const segs=t.fontSize===figma.mixed?t.getStyledTextSegments(['fontSize','fontName']):[{start:0,end:t.characters.length,characters:t.characters,fontSize:t.fontSize,fontName:t.fontName}];
  const plan=[];let bad=false;for(const g of segs){const p=pick(q,t,g.characters,g.fontSize);if(!p){bad=true;break;}plan.push({g,p});}
  if(bad){miss.push(t.id+' '+norm(t.characters)+'|'+(t.fontSize===figma.mixed?'mixed':Math.round(t.fontSize*100)/100));continue;}
  for(const {g,p} of plan){const st=W[p.r[1]];const fn=g.fontName&&g.fontName!==figma.mixed?g.fontName.style:'mixed';w[fn+'>'+st]=(w[fn+'>'+st]||0)+1;how[p.how]=(how[p.how]||0)+1;}
  const r0=plan[0].p.r,s0=plan[0].p.sc;
  if(t.fontSize!==figma.mixed){const lh=lhOf(r0,s0);const ls=Math.round(r0[4]*s0*1000)/1000;
   const dl=t.lineHeight===figma.mixed||t.lineHeight.unit!==lh.unit||(lh.value!=null&&Math.abs(t.lineHeight.value-lh.value)>0.01);
   const ds=t.letterSpacing===figma.mixed||t.letterSpacing.unit!=='PIXELS'||Math.abs(t.letterSpacing.value-ls)>0.01;
   const da=t.textAlignHorizontal!==r0[5];if(dl||ds||da)diffIds.push(t.id+' '+norm(t.characters)+(dl?' lh:'+JSON.stringify(t.lineHeight)+'>'+(lh.value??'auto'):'')+(ds?' ls:'+(t.letterSpacing.value??'mixed')+'>'+ls:'')+(da?' al:'+t.textAlignHorizontal+'>'+r0[5]:''));}
  if(APPLY){for(const {g} of plan){if(g.fontName&&g.fontName!==figma.mixed)await figma.loadFontAsync(g.fontName);}
   if(t.fontName===figma.mixed){for(const f of t.getRangeAllFontNames(0,t.characters.length))await figma.loadFontAsync(f);}else await figma.loadFontAsync(t.fontName);
   for(const {g,p} of plan){const st=W[p.r[1]];await figma.loadFontAsync({family:'Pretendard',style:st});
    t.setRangeFontName(g.start,g.end,{family:'Pretendard',style:st});t.setRangeLineHeight(g.start,g.end,lhOf(p.r,p.sc));
    t.setRangeLetterSpacing(g.start,g.end,{unit:'PIXELS',value:Math.round(p.r[4]*p.sc*1000)/1000});}
   t.textAlignHorizontal=r0[5];mutated.push(t.id);}
  ok++;}
 out.push({dev:DEV[i],texts:texts.length,matched:ok,how,weights:w,diffIds,miss,missN:miss.length});}
return{apply:APPLY,pretendardStyles:fams,need,lack,devices:out,mutatedN:mutated.length,mutatedNodeIds:mutated};`;
if (target === "plugin") {
  process.stdout.write(`// IKEA Portfolio — Live Device Pretendard restore (${mode === "apply" ? "APPLY" : "DRY RUN"}). Generated by .qa/figma-sync/gen-font-all.js\n(async()=>{try{const res=await (async()=>{${body}})();\nconst s=JSON.stringify(res,(k,v)=>k==='mutatedNodeIds'?undefined:v,1);console.log(s);\nfigma.showUI('<pre style="font:11px monospace;white-space:pre-wrap">'+s.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')+'</pre>',{width:520,height:600});}\ncatch(e){figma.closePlugin('Error: '+e.message);}})();\n`);
} else process.stdout.write(body);
