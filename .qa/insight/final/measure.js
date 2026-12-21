(async()=>{
const S=document.querySelector('[data-insr]');const top=S.getBoundingClientRect().top+scrollY,span=S.offsetHeight-innerHeight;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const R=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(v=>+v.toFixed(1))};
const op=e=>{let o=1;for(let n=e;n&&n!==S;n=n.parentElement)o*=+getComputedStyle(n).opacity;return +o.toFixed(3)};
const lines=e=>{const out=[];let cur='',y=null;const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){if(t.parentElement.closest('.isf-sr'))continue;for(let i=0;i<t.length;i++){const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+1);const rc=r.getClientRects()[0];const ch=t.data[i];if(!rc){cur+=ch;continue}const yy=Math.round(rc.top);if(y!==null&&Math.abs(yy-y)>4){out.push(cur);cur=''}y=yy;cur+=ch}}out.push(cur);return out.map(s=>s.trim())};
const T=e=>({r:R(e),o:op(e),l:lines(e)});
const snap=()=>{const o={};const intro=S.querySelector('.isf-intro');o.intro={o:op(intro),idx:[...intro.querySelectorAll('.isf-index span')].map(T),h:T(intro.querySelector('.isf-heading')),b:T(intro.querySelector('.isf-body'))};
o.objs=[...S.querySelectorAll('.isf-obj')].map(x=>({pos:x.dataset.pos,r:R(x.querySelector('img')),o:op(x)}));
o.scenes=[...S.querySelectorAll('.isf-scene')].map(sc=>{const tx=sc.querySelector('.isf-txt');return {on:sc.hasAttribute('data-on'),txt:{o:op(tx),n:T(tx.querySelector('.isf-n')),t:T(tx.querySelector('.isf-title')),p:T(tx.querySelector('.isf-prob'))},q:[...sc.querySelectorAll('.isf-q')].map(q=>({p:q.querySelector('.isf-q__av').textContent,r:R(q),o:op(q),av:R(q.querySelector('.isf-q__av')),cap:T(q.querySelector('figcaption')),bq:T(q.querySelector('blockquote'))}))}});return o};
const go=st=>scrollTo(0,top+span*(st+.5)/4);
const freezeFloat=()=>document.getAnimations().filter(a=>a.animationName==='isf-float').forEach(a=>{a.pause();a.currentTime=0});
const out={vw:innerWidth,vh:innerHeight,rest:[],trans:{}};
for(const st of [0,1,2,3]){go(st);await sleep(2600);freezeFloat();out.rest.push(snap())}
go(1);await sleep(2600);
go(2);await sleep(60);
const anims=document.getAnimations().filter(a=>a.animationName!=='isf-float'&&S.contains(a.effect&&a.effect.target));anims.forEach(a=>a.pause());freezeFloat();
for(const t of [120,540,1000,1540]){anims.forEach(a=>{a.currentTime=t});await sleep(50);out.trans[t]=snap()}
anims.forEach(a=>a.play());
return JSON.stringify(out)})()
