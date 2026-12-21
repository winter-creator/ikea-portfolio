window.__res=null;(()=>{const lb=(el,scr)=>{let x=0,y=0,n=el;while(n&&n!==scr){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return n?{y,h:el.offsetHeight}:null};
const out={};for(const [k,sel] of [['home','section.pva'],['cat','.pvc'],['plp','.pvl'],['pdp','.pvd']]){const sec=document.querySelector(sel);const scr=sec.querySelector('.ika-screen');let top=0,bot=844;
scr.querySelectorAll('.ika-top').forEach(t=>{if(t.closest('[inert]'))return;const b=lb(t,scr);if(b&&b.h>0)top=Math.max(top,b.y+b.h)});
const bots=[];scr.querySelectorAll('.ika-bottom, [data-float]').forEach(t=>{if(t.closest('[inert]'))return;const b=lb(t,scr);if(b&&b.h>0){bot=Math.min(bot,b.y);bots.push(t.className+':'+b.y)}});
const pill=scr.querySelector('.ika-tabbar__pill');out[k]={viewTop:(top||104)+8,viewBot:bot-16,oldTop:112,oldBot:726,bottoms:bots,pillTop:lb(pill,scr).y+pill.offsetParent.offsetTop}}
window.__res=JSON.stringify(out)})();1
