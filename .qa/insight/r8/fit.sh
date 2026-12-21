# args: W H → per stage: each chip's bubble width vs widest line, height vs lines, lines, subtitle text, avatar/subtitle tops
W=$1; H=$2
ab(){ agent-browser --session r8f "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null
ab open "http://localhost:3000/proto/insight/refinement?opt=jh&ui=chip&mo=seq&at=in" >/dev/null; ab wait 3000 >/dev/null
ab eval "$(cat lib.js)" >/dev/null
ab eval "(async()=>{const out=[];for(const st of [1,2,3]){__go(st,0.5);await __sleep(2400);
 for(const f of __S.querySelectorAll('.inj-scene[data-on] .jht--chip')){const bq=f.querySelector('blockquote');const cs=getComputedStyle(bq);const pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight),pt=parseFloat(cs.paddingTop),pb=parseFloat(cs.paddingBottom),lh=parseFloat(cs.lineHeight);
  const b=bq.getBoundingClientRect();const r=document.createRange();r.selectNodeContents(bq);const rs=[...r.getClientRects()];const tops=[...new Set(rs.map(x=>Math.round(x.top)))];const right=Math.max(...rs.map(x=>x.right)),left=Math.min(...rs.map(x=>x.left));
  const cap=f.querySelector('figcaption');const vis=[...cap.childNodes].filter(n=>!(n.classList&&n.classList.contains('jht__sr'))).map(n=>n.textContent).join('');
  const av=f.querySelector('.jht__av').getBoundingClientRect();const cr=cap.getBoundingClientRect();
  out.push('s'+st+' '+f.querySelector('.jht__av').textContent+' sub=\"'+vis+'\" lines='+tops.length+' box='+Math.round(b.width)+'x'+Math.round(b.height)+' slackX='+(b.right-pr-right).toFixed(1)+'/'+(left-b.left-pl).toFixed(1)+' slackY='+(b.height-pt-pb-tops.length*lh).toFixed(1)+' avTop-subTop='+(cr.top-av.top).toFixed(1)+' fig='+Math.round(f.getBoundingClientRect().width))}}
 return '$W '+out.join(' || ')})()" | tr -d '\\' | sed 's/ || /\n  /g'
ab close >/dev/null
