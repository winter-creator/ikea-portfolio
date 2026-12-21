// audit.js — Figma text specs (window.__FIG) vs the live apps: computed style + glyph boxes in app px, page coordinates.
// Also the portfolio part heads (kicker / heading / body) of all 5 parts. Result in window.__res.
window.__res=null;(async()=>{try{await document.fonts.ready;await new Promise(r=>setTimeout(r,400));
const F=window.__FIG;const norm=s=>s.replace(/\s+/g,'').replace(/[￦₩]/g,'￦');
const parts={main:'.pva:not(.pvc):not(.pvl):not(.pvd):not(.pvq)',cat1:'.pvc',cat3:'.pvc',plp:'.pvl',pdp:'.pvd',pay:'.pvq'};
const out={fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).filter((v,i,a)=>a.indexOf(v)===i)};
for(const [k,sel] of Object.entries(parts)){const sec=document.querySelector(sel);if(!sec){out[k]='no section';continue}
 const apps=[...sec.querySelectorAll('.ika')].filter(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));const app=apps[0];if(!app){out[k]='no app';continue}
 const scr=app.querySelector('.ika-screen').getBoundingClientRect();const kk=scr.width/390;
 // text nodes
 const tw=document.createTreeWalker(app,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.textContent.trim()&&!n.parentElement.closest('[inert],[aria-hidden="true"] svg')?1:2});
 const nodes=[];let n;while((n=tw.nextNode()))nodes.push(n);
 const rows=[];
 for(const f of F[k]){const want=norm(f[0]);let best=null;
  for(const t of nodes){const el=t.parentElement;const txt=norm(t.textContent);const w2=want.replace(/^￦/,'');if(!txt||txt.length<1||!(txt.startsWith(w2.slice(0,Math.min(w2.length,10)))||(txt.length>=2&&w2.startsWith(txt.slice(0,10)))))continue;
   const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')continue;
   const rg=document.createRange();rg.selectNodeContents(t);const rs=[...rg.getClientRects()].filter(r=>r.width>0);if(!rs.length)continue;
   const r0=rs[0];let sc=0;let p=el.parentElement;while(p&&p!==app){if(p.scrollHeight>p.clientHeight+2&&/auto|scroll/.test(getComputedStyle(p).overflowY)){sc+=p.scrollTop}p=p.parentElement}
   const L=Math.min(...rs.filter(r=>Math.abs(r.top-r0.top)<2).map(r=>r.left)),R=Math.max(...rs.filter(r=>Math.abs(r.top-r0.top)<2).map(r=>r.right));
   const x=(L-scr.left)/kk,w=(R-L)/kk,yc=(r0.top+r0.height/2-scr.top)/kk+sc;
   const fy=f[2]+(f[10]||f[4]<f[5]*1.5?f[4]/2:f[5]*(parseFloat(f[7])/100||1.2)/2);
   const d=Math.abs(yc-fy);if(!best||d<best.d)best={d,el,cs,x,w,yc,fy}}
  if(!best){rows.push([f[0].slice(0,16),'MISSING']);continue}
  const {cs,x,w,yc,fy}=best;const fs=parseFloat(cs.fontSize),lhpx=cs.lineHeight==='normal'?'n':+(parseFloat(cs.lineHeight)).toFixed(1);
  const fl=f[5]*(f[7]==='A'?1.2:parseFloat(f[7])/100);
  const ls=cs.letterSpacing==='normal'?0:+parseFloat(cs.letterSpacing).toFixed(2);
  const fam=cs.fontFamily.split(',')[0].replace(/["']/g,'').slice(0,14);
  const al=f[9];const dx=al==='C'?+((x+w/2)-(f[1]+f[3]/2)).toFixed(1):al==='R'&&f[3]>w+4?+((x+w)-(f[1]+f[3])).toFixed(1):+(x-f[1]).toFixed(1);
  const fw=f[9]==='C'&&f[3]>w+8?null:f[3];
  rows.push([f[0].slice(0,16),'dx',dx,'dy',+(yc-fy).toFixed(1),'dw',fw?+(w-fw).toFixed(1):'-','fs',fs===f[5]?'=':fs+'/'+f[5],'fw',+cs.fontWeight===f[6]?'=':cs.fontWeight+'/'+f[6],'lh',Math.abs(lhpx-fl)<0.6?'=':lhpx+'/'+fl.toFixed(1),'ls',Math.abs(ls-f[8])<0.06?'=':ls+'/'+f[8],fam])}
 out[k]=rows}
// portfolio part heads
out.heads=[...document.querySelectorAll('.pva-head')].map(h=>{const g=e=>{if(!e)return null;const c=getComputedStyle(e);const r=e.getBoundingClientRect();return [e.tagName+'.'+e.className.split(' ')[0],c.fontSize,c.fontWeight,c.lineHeight,c.letterSpacing,c.textAlign,c.fontFamily.split(',')[0].slice(0,12),Math.round(r.right),Math.round(r.width),c.color]};
 return {sec:h.closest('section').className.split(' ').slice(4,6).join(' '),kicker:g(h.querySelector('.pv-kicker')),heading:g(h.querySelector('.pv-heading,h2,h3')),body:g(h.querySelector('.pv-body p,.pv-body'))}});
out.minis=[...document.querySelectorAll('.pvp-mini')].map(m=>{const a=m.querySelector('.pv-kicker'),b=m.querySelector('.pvp-mini__q');const c1=getComputedStyle(a),c2=getComputedStyle(b);return [c1.fontSize,c1.fontWeight,c1.textAlign,c2.fontSize,c2.fontWeight,c2.textAlign]});
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
