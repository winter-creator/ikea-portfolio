// root.js — production root checks (2026-12-21): metadata, section set, render signature (for / vs /proto/portfolio parity),
// fonts, overflow, Preview BNB (icon-only, active state, none in Payment), off-screen pause, duplicate SVG transfers.
window.__res=null;(async()=>{try{const sl=m=>new Promise(r=>setTimeout(r,m));const o={path:location.pathname};
const m=n=>{const e=document.querySelector(`meta[name="${n}"],meta[property="${n}"]`);return e?e.content:null};
o.meta={title:document.title,lang:document.documentElement.lang,description:m('description'),ogTitle:m('og:title'),ogDesc:!!m('og:description'),ogImage:m('og:image'),ogW:m('og:image:width'),ogH:m('og:image:height'),ogAlt:m('og:image:alt'),twCard:m('twitter:card'),twImage:m('twitter:image'),robots:m('robots'),viewport:m('viewport'),theme:m('theme-color'),
 icons:[...document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]')].map(l=>l.rel+' '+l.getAttribute('href').split('?')[0]+' '+(l.sizes&&l.sizes.value||''))};
const S=[['cover','.hy-cover'],['showcase','.sc-b'],['overview','.ov'],['desk','.dsk'],['ur','[data-urs]'],['us','[data-usr]'],['insight','.isf'],['preview','.pv-final'],['closing','.cl-final .cl']];
o.sections=S.map(([k,q])=>{const e=document.querySelector(q);return k+':'+(e?e.getElementsByTagName('*').length:'MISSING')}).join(' ');
const wrap=document.querySelector('.proto');o.wrap=wrap?{cls:wrap.className.split(' ').filter(c=>!/^__/.test(c)).length+' classes',lang:wrap.lang,parent:wrap.parentElement.tagName}:null;
const ff=q=>{const e=document.querySelector(q);return e?getComputedStyle(e).fontFamily.split(',')[0]+'/'+getComputedStyle(e).fontWeight+'/'+getComputedStyle(e).fontSize:'-'};
o.fonts={coverTitle:ff('.hy-cover__title'),pvBody:ff('.pv-p--text'),appText:ff('.pva .ika'),ovBody:ff('.ovp__p1')};
o.sheets=document.styleSheets.length;o.dom=document.getElementsByTagName('*').length;o.overflowX=document.documentElement.scrollWidth-innerWidth;
// BNB per Preview part (live app only)
const parts=[...document.querySelectorAll('.pv-final > section')];
o.bnb=parts.map(s=>{const a=[...s.querySelectorAll('.ika')].find(a=>!a.closest('[inert]')&&!a.parentElement.closest('.ika'));if(!a)return 'noapp';const tabs=[...a.querySelectorAll('.ika-tab')].filter(t=>t.offsetParent);
 if(!tabs.length)return (s.className.split(' ')[1]||s.className)+':noBNB';const cur=tabs.filter(t=>t.getAttribute('aria-current')==='page');const txt=tabs.map(t=>[...t.querySelectorAll('*')].filter(n=>n.childNodes.length&&[...n.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&n.offsetParent&&getComputedStyle(n).visibility!=='hidden'&&!n.closest('.sr-only')&&n.getBoundingClientRect().width>1).length).reduce((a,b)=>a+b,0);
 const ic=cur[0]&&cur[0].querySelector('.ika-tab__icon img');return (s.className.split(' ').slice(0,2).join('.'))+':tabs'+tabs.length+' visibleLabels'+txt+' current'+cur.length+' '+(ic?getComputedStyle(ic).backgroundColor:'')});
// off-screen pause
const pf=()=>[...document.querySelectorAll('[data-pf-off]')].map(e=>e.className.split(' ')[0]).join(',')||'none';
o.pfTop=pf();const pay=document.querySelector('.pvq');scrollTo({top:Math.ceil(scrollY+pay.getBoundingClientRect().top)+2,behavior:'instant'});await sl(1500);
o.pfPayment=pf();o.runningAtPayment=document.getAnimations().filter(a=>a.playState==='running').length;scrollTo({top:0,behavior:'instant'});await sl(800);
const res=performance.getEntriesByType('resource');o.failed=res.filter(r=>r.responseStatus>=400).map(r=>r.responseStatus+' '+r.name);
o.dupSvg=res.filter(r=>/home-(bf670|e1d59|da4dd|3b746)\.svg/.test(r.name)).map(r=>r.name.split('/').pop()+' '+r.initiatorType+' tx'+r.transferSize+' st'+r.responseStatus);
o.fontsReq=res.filter(r=>/woff2/.test(r.name)).length;o.broken=[...document.images].filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth).length;
window.__res=JSON.stringify(o)}catch(e){window.__res='ERR '+e.stack}})();1
