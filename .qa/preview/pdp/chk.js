window.__res=null;(async()=>{try{const out={};
for(const [k,sel] of [['home','section.pva'],['cat','.pvc'],['plp','.pvl'],['pdp','.pvd']]){const sec=document.querySelector(sel)||document.querySelectorAll('.pva')[0];
 const app=sec.querySelector('.ika');const scr=app.querySelector('.ika-screen');const sr=scr.getBoundingClientRect();const s=sr.width/390;
 const pill=app.querySelector('.ika-tabbar__pill')||app.querySelector('.ika-tabbar > *');const pr=pill.getBoundingClientRect();const se=app.querySelector('.ika-tabbar__search').getBoundingClientRect();
 const act=app.querySelector('.ika-tab[aria-current], .ika-tab[aria-selected="true"], .ika-tab.is-on, .ika-tab[data-on]');
 const head=sec.querySelector('.pva-head');const hc=[...head.children].reduce((a,c)=>{const r=c.getBoundingClientRect();return [Math.min(a[0],r.top),Math.max(a[1],r.bottom)]},[1e9,-1e9]);
 out[k]={pill:[(pr.left-sr.left)/s,(pr.top-sr.top)/s,(pr.bottom-sr.top)/s,pr.width/s].map(v=>+v.toFixed(1)),search:[(se.left-sr.left)/s,(se.top-sr.top)/s,se.width/s].map(v=>+v.toFixed(1)),labels:app.querySelectorAll('.ika-tabbar__pill span:not(:empty)').length,active:act?act.getAttribute('aria-label')||act.textContent:null,headContentH:Math.round(hc[1]-hc[0]),vh:innerHeight};}
const pl=document.querySelector('.pvl .ikp');const nm=[...pl.querySelectorAll('.ikp-row2 .ikp-card__name')].map(e=>e.getBoundingClientRect().bottom);const sr=pl.querySelector('.ika-screen').getBoundingClientRect();const s=sr.width/390;const pt=pl.querySelector('.ika-tabbar__pill').getBoundingClientRect().top;
out.plpRow2NameBottomVsPill=nm.map(b=>+((pt-b)/s).toFixed(1));
window.__res=JSON.stringify(out)}catch(e){window.__res='ERR '+e.stack}})();1
