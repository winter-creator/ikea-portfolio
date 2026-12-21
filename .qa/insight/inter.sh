W=$1; H=$2
ab(){ agent-browser --session inI "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light no-preference >/dev/null
W8='window.__w=async(n,dy,gap=30)=>{let p=0;for(let k=0;k<n;k++){const el=document.elementFromPoint(innerWidth/2,innerHeight/2);const e=new WheelEvent("wheel",{deltaY:typeof dy==="function"?dy(k):dy,bubbles:true,cancelable:true});el.dispatchEvent(e);if(e.defaultPrevented)p++;else scrollBy(0,e.deltaY);await new Promise(r=>setTimeout(r,gap))}return p};window.__sl=m=>new Promise(r=>setTimeout(r,m));1'
D='k=>Math.max(4,120*Math.pow(.85,k))'
for o in c b; do
ab open "http://localhost:3000/proto/insight/refinement?opt=$o&at=us2" >/dev/null; ab wait 3500 >/dev/null; ab eval "$W8" >/dev/null
echo "== $W x $H opt=$o"
echo "US2 -> gesture: $(ab eval "(async()=>{await __sl(600);const ins=document.querySelector('[data-insr]');const y0=Math.round(scrollY);await __w(20,$D);await __sl(2200);return JSON.stringify({y0,y:Math.round(scrollY),usEnd:Math.round(document.querySelector('[data-usr]').getBoundingClientRect().bottom+scrollY-innerHeight),insTop:Math.round(ins.getBoundingClientRect().top+scrollY),run:ins.dataset.autoRun,done:ins.dataset.autoDone})})()")"
if [ $o = c ]; then
echo "stage gesture 1: $(ab eval "(async()=>{const st=[...document.querySelectorAll('.inc [data-stage]')];await __w(20,$D);await __sl(2200);return JSON.stringify({y:Math.round(scrollY),s2:Math.round(st[1].getBoundingClientRect().top+scrollY),act:[...document.querySelectorAll('.inc-prog li')].findIndex(n=>n.hasAttribute('data-act')),in:st.map(s=>s.hasAttribute('data-in'))})})()")"
echo "stage gesture 2: $(ab eval "(async()=>{const st=[...document.querySelectorAll('.inc [data-stage]')];await __w(20,$D);await __sl(2200);return JSON.stringify({y:Math.round(scrollY),s3:Math.round(st[2].getBoundingClientRect().top+scrollY),act:[...document.querySelectorAll('.inc-prog li')].findIndex(n=>n.hasAttribute('data-act')),in:st.map(s=>s.hasAttribute('data-in'))})})()")"
echo "up gesture: $(ab eval "(async()=>{const st=[...document.querySelectorAll('.inc [data-stage]')];await __w(20,k=>-($D)(k));await __sl(2200);return JSON.stringify({y:Math.round(scrollY),s2:Math.round(st[1].getBoundingClientRect().top+scrollY),s3bottom:Math.round(st[2].getBoundingClientRect().bottom+scrollY)})})()")"
else
echo "B entry + hover: $(ab eval "(async()=>{const b=document.querySelector('.inb-board');b.scrollIntoView({block:'center'});await __sl(1500);const cells=[...document.querySelectorAll('.inb-cell')];cells[1].dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));await __sl(500);return JSON.stringify({in:b.hasAttribute('data-in'),dim:cells.filter(c=>c.hasAttribute('data-dim')).length,op:getComputedStyle(cells[0]).opacity,act:getComputedStyle(cells[1]).opacity})})()")"
fi
done
echo "errors: $(ab errors 2>/dev/null | head -5)"
