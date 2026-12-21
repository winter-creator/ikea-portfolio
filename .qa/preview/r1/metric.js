window.__res=null;(async()=>{try{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const opt=new URLSearchParams(location.search).get('opt');
const root=document.querySelector('[data-pvr] .pv');const T=root.querySelector('.pvb-track,.pvc-track')||root;
const top=T.getBoundingClientRect().top+scrollY;const span=T.offsetHeight-innerHeight;
const check=()=>{const dev=root.querySelector('.ika').getBoundingClientRect();const svg=root.querySelector('svg.pv-lines');
 const notes=[...root.querySelectorAll('.pv-note[data-anchor]')].filter(n=>+getComputedStyle(n).opacity>.98&&n.dataset.live!=='0'&&n.dataset.seen==='1');
 const rs=notes.map(n=>n.getBoundingClientRect());
 const devOv=rs.some(r=>r.right>dev.left+1&&r.left<dev.right-1&&r.bottom>dev.top&&r.top<dev.bottom);
 let nn=0;for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i],b=rs[j];nn=Math.max(nn,Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)))}
 const out=rs.some(r=>r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth);
 const box=svg.getBoundingClientRect();const dots=[...svg.querySelectorAll('circle')].map(c=>({x:+c.getAttribute('cx')+box.left,y:+c.getAttribute('cy')+box.top}));
 const miss=notes.map(n=>{const a=root.querySelector('.ika '+n.dataset.anchor).getBoundingClientRect();return dots.some(d=>d.x>=a.left-2&&d.x<=a.right+2&&d.y>=a.top-2&&d.y<=a.bottom+2)?0:1}).reduce((x,y)=>x+y,0);
 const edge=rs.length?Math.round(Math.min(...rs.map(r=>Math.min(r.top,innerHeight-r.bottom,r.left,innerWidth-r.right)))):null;
 return {ids:notes.map(n=>n.querySelector('.pv-note__n').textContent),lines:dots.length,devOv,nn:Math.round(nn),out,miss,edge}};
const firstSeen={};let bad=[];const agg={devOv:0,nn:0,out:0,miss:0,minEdge:1e9,maxVis:0};
const add=(c,tag)=>{if(c.devOv)agg.devOv++;agg.nn=Math.max(agg.nn,c.nn);if(c.out)agg.out++;agg.miss+=c.miss;if(c.edge!=null)agg.minEdge=Math.min(agg.minEdge,c.edge);agg.maxVis=Math.max(agg.maxVis,c.ids.length);if(c.devOv||c.nn||c.out||c.miss)bad.push(tag+JSON.stringify(c))};
if(opt==='b'){const N=+getComputedStyle(T).getPropertyValue('--n');const per=[];for(let k=0;k<N;k++){scrollTo(0,top+span*(k+.5)/N);await sleep(2400);const c=check();add(c,'s'+k);per.push('s'+k+':'+c.ids.join('+'));}
 // gestures to read all: drive through with wheel
 scrollTo(0,top);await sleep(1500);let g=0;const t0=performance.now();while(+T.dataset.stage<N-1&&g<20){const e=new WheelEvent('wheel',{deltaY:100,cancelable:true,bubbles:true});dispatchEvent(e);if(!e.defaultPrevented)scrollBy(0,100);g++;await sleep(1500)}
 window.__res=JSON.stringify({opt,per:per.join(' '),agg,bad:bad.slice(0,3),gestures:g,secs:Math.round((performance.now()-t0)/100)/10,scrollPx:Math.round(scrollY-top),sectionVh:+(T.offsetHeight/innerHeight).toFixed(2)});return}
// a / c: sample continuous scroll
const start=opt==='a'?top:top;const end=top+span;let lastNew=start;
for(let y=start;y<=end;y+=Math.round(innerHeight*0.04)){scrollTo(0,y);await sleep(opt==='a'?520:140);const c=check();add(c,'y'+Math.round(y-top));for(const id of c.ids)if(!(id in firstSeen)){firstSeen[id]=Math.round(y-top);lastNew=y}}
window.__res=JSON.stringify({opt,agg,bad:bad.slice(0,3),firstSeen,allSeenPx:Math.round(lastNew-top),allSeenVh:+((lastNew-top)/innerHeight).toFixed(2),sectionVh:+(root.offsetHeight/innerHeight).toFixed(2)})
}catch(e){window.__res='ERR '+e.stack}})();1
