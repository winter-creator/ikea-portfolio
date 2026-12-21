// gen-font.js <capIndex> <figmaDeviceId> [apply] — print the use_figma code that restores one Live Device's app
// typography from runs.json (web computed styles of the 2026-12-19 capture): Pretendard + original weight, size,
// line-height, letter-spacing, alignment. Figma layer order differs from DOM order, so text nodes are matched by
// (normalized text, font size) — the size survived the sync. Without "apply" it is a dry run (match report only).
// Only TEXT nodes inside the given Live Device frame are touched; portfolio text (Part Head, Annotation) is not.
const runs = require("./runs.json");
const [ci, dev, mode] = process.argv.slice(2);
const cap = runs[+ci];
const norm = (s) => s.replace(/\s+/g, " ").trim().slice(0, 18);
const px = (v) => (v == null || v === "normal" ? null : Math.round(parseFloat(v) * 100) / 100);
const ta = (v) => (v === "center" ? "CENTER" : v === "right" || v === "end" ? "RIGHT" : v === "justify" ? "JUSTIFIED" : "LEFT");
const rows = cap.runs.filter((r) => r.fam && /pretendard/i.test(r.fam)).map((r) => [norm(r.t), +r.fw, px(r.fs), px(r.lh), px(r.ls) ?? 0, ta(r.ta)]);
const code = `const APPLY=${mode === "apply"};const DEV='${dev}';const R=${JSON.stringify(rows)};
const page=await figma.getNodeByIdAsync('95:646');await figma.setCurrentPageAsync(page);
const d=await figma.getNodeByIdAsync(DEV);if(!d||d.type!=='FRAME'||!d.name.startsWith('Live Device'))return{err:'device not found',DEV};
const fams=(await figma.listAvailableFontsAsync()).filter(f=>f.fontName.family==='Pretendard').map(f=>f.fontName.style);
const W={100:'Thin',200:'ExtraLight',300:'Light',400:'Regular',500:'Medium',600:'SemiBold',700:'Bold',800:'ExtraBold',900:'Black'};
if(APPLY&&!fams.length)return{err:'Pretendard not available in this Figma session — nothing changed'};
const norm=s=>s.replace(/\\s+/g,' ').trim().slice(0,18);
const q=new Map();for(const r of R){const k=r[0]+'|'+r[2];if(!q.has(k))q.set(k,[]);q.get(k).push(r);}
const texts=d.findAllWithCriteria({types:['TEXT']});const done=[],miss=[],diff={size:0,lh:0,ls:0,align:0},w={};
for(const t of texts){if(t.fontName===figma.mixed){miss.push(t.id+' mixed');continue;}
 const k=norm(t.characters)+'|'+Math.round(t.fontSize*100)/100;const L=q.get(k);
 const r=L&&L.length?(L.length>1?L.shift():L[0]):null;if(!r){miss.push(t.id+' '+k);continue;}
 const st=W[r[1]];w[t.fontName.style+'>'+r[1]]=(w[t.fontName.style+'>'+r[1]]||0)+1;
 const lh=r[3]==null?{unit:'AUTO'}:{unit:'PIXELS',value:r[3]};
 if(t.lineHeight.unit!==lh.unit||(lh.value!=null&&Math.abs(t.lineHeight.value-lh.value)>0.01))diff.lh++;
 if(Math.abs(t.letterSpacing.value-r[4])>0.01||t.letterSpacing.unit!=='PIXELS')diff.ls++;
 if(t.textAlignHorizontal!==r[5])diff.align++;
 if(APPLY){if(!fams.includes(st)){miss.push(t.id+' no style '+st);continue;}
  await figma.loadFontAsync(t.fontName);await figma.loadFontAsync({family:'Pretendard',style:st});
  t.fontName={family:'Pretendard',style:st};t.lineHeight=lh;t.letterSpacing={unit:'PIXELS',value:r[4]};t.textAlignHorizontal=r[5];}
 done.push(t.id);}
return{dev:DEV,apply:APPLY,pretendardStyles:fams,texts:texts.length,matched:done.length,miss,weights:w,diff,mutatedNodeIds:APPLY?done:[]};`;
process.stdout.write(code);
