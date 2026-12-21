# args: W H → at scene 1 of jh, jump to each toast via dots; report rect, visible count, text
W=$1; H=$2
ab(){ agent-browser --session inH "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=jh&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
ab eval "(async()=>{const S=document.querySelector('[data-insr]');const top=S.getBoundingClientRect().top+scrollY;const span=S.offsetHeight-innerHeight;scrollTo(0,top+span*1.5/4);await new Promise(r=>setTimeout(r,1500));const out=[];
for(let k=0;k<5;k++){const cur=S.querySelector('.injh-b[data-s=cur]');cur.querySelectorAll('.injh-dots button')[k].click();await new Promise(r=>setTimeout(r,900));
const vis=[...S.querySelectorAll('.injh-b')].filter(b=>+getComputedStyle(b).opacity>0.5);const t=vis[0]?.querySelector('.inx-toast');const r=t.getBoundingClientRect();const d=vis[0].querySelector('.injh-dots').getBoundingClientRect();
out.push({k,n:vis.length,who:t.querySelector('figcaption').textContent,txt:t.querySelector('blockquote').textContent,rect:[r.x,r.y,r.width,r.height].map(Math.round).join(','),dots:[d.x,d.y].map(Math.round).join(','),tab:[...S.querySelectorAll('.injh-dots button')].filter(b=>b.tabIndex===0).length,over:r.right>innerWidth||r.left<0||r.bottom>innerHeight||r.top<0})}
return JSON.stringify(out)})()"
