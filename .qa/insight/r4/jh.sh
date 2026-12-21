# args: W H opt  → per scene: screenshot + JSON rects (intro, hero obj, text, visible toasts)
W=$1; H=$2; o=$3
ab(){ agent-browser --session inH "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=$o&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click()' >/dev/null
for s in 0 1 2 3; do
  ab eval "(async()=>{const S=document.querySelector('[data-insr]');const top=S.getBoundingClientRect().top+scrollY;const span=S.offsetHeight-innerHeight;scrollTo(0,top+span*($s+0.5)/4);await new Promise(r=>setTimeout(r,1500));
  const R=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round).join(',')};
  const vis=e=>{let n=e;while(n&&n!==S){const c=getComputedStyle(n);if(+c.opacity<0.5)return false;n=n.parentElement}return true};
  const intro=S.querySelector('.injp-intro,.inj-head');
  const hero=S.querySelector('[data-pos=hero]');
  const txt=[...S.querySelectorAll('.inj-txt,.injp-txt')].find(vis);
  const toasts=[...S.querySelectorAll('.inx-toast')].filter(vis).map(t=>t.querySelector('figcaption').textContent.slice(0,2)+'@'+R(t));
  return JSON.stringify({lp:getComputedStyle(S.querySelector('.inj,.injp')).getPropertyValue('--lp'),o:'$o',W:$W,s:$s,intro:intro&&vis(intro)?{idx:R(intro.querySelector('.in-index')),h:R(intro.querySelector('.in-heading')),b:R(intro.querySelector('.in-body'))}:null,hero:R(hero),txt:R(txt),toasts})})()"
  ab screenshot "r4/$o-$W-s$s.png" >/dev/null
done
