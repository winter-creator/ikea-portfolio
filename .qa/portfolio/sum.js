// sum.js file — compact view of a walk log: collapse consecutive native steps inside one section
const L=require('fs').readFileSync(process.argv[2],'utf8').split('\n').filter(l=>l.startsWith('{')).map(JSON.parse);
console.log(JSON.stringify(L[0]));let prev=null,acc=null;const rows=[];
for(const r of L.slice(1)){const key=r.sec+'|'+r.note+'|'+(r.ms>900?'D':'n');if(acc&&acc.key===key&&r.ms<=900){acc.n++;acc.dy+=r.dy;continue}acc={key,n:1,...r};rows.push(acc)}
for(const r of rows)console.log([r.label,r.sec,r.note||'',r.n>1?'x'+r.n:'',r.dy,r.ms,r.drv].join(' | '));
const D=L.slice(1).filter(r=>r.ms>900);console.log('drives',D.length,'ms',Math.min(...D.map(r=>r.ms)),'-',Math.max(...D.map(r=>r.ms)));
const notes=new Set();L.slice(1).forEach(r=>r.note&&r.note.split('+').forEach(n=>notes.add(n)));console.log('notes',notes.size);
const H=L.slice(1).flatMap(r=>r.hook||[]).filter(h=>h.dur);const full=H.filter(h=>h.dur>=1199);
console.log('hook drives',H.length,'planned dur',Math.min(...H.map(h=>h.dur)),'-',Math.max(...H.map(h=>h.dur)),'| full-length',full.length,'actual ms',Math.min(...full.map(h=>h.ms)),'-',Math.max(...full.map(h=>h.ms)),'| shortened',H.filter(h=>h.dur<1199).map(h=>h.dur).join(','));
const tail=L.filter(l=>l.label==null&&!l.missing);
