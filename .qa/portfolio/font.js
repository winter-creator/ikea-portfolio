// font.js — every Live Device app on the page: text nodes' computed family/size/weight; anything not Pretendard
window.__res=null;(async()=>{try{await document.fonts.ready;const apps=[...document.querySelectorAll('.ika')].filter(a=>!a.parentElement.closest('.ika'));const res=[];
for(const a of apps){const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let n,tot=0;const bad={};const ctl={};while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;const cs=getComputedStyle(e);tot++;const fam=cs.fontFamily.split(',')[0].replace(/"/g,'').trim();if(!/pretendard/i.test(fam))bad[fam]=(bad[fam]||0)+1}
 for(const c of a.querySelectorAll('button,input,textarea,select')){const f=getComputedStyle(c).fontFamily.split(',')[0].replace(/"/g,'');ctl[f]=(ctl[f]||0)+1}
 const sec=a.closest('section,main');res.push({in:(sec&&String(sec.className).split(' ').slice(0,2).join('.'))||'-',texts:tot,nonPretendard:bad,controls:ctl})}
const faces=[...document.fonts].filter(f=>/pretendard/i.test(f.family)).map(f=>f.weight+':'+f.status);
window.__res=JSON.stringify({apps:res,faces})}catch(e){window.__res='ERR '+e.stack}})();1
