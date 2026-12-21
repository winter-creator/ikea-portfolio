#!/bin/bash
# usage: viewer.sh W H — Viewer background-scroll lock, focus restore, gutter, Auto Complete interplay
W=$1; H=$2; ab(){ agent-browser "$@"; }
Y='(()=>JSON.stringify({y:Math.round(scrollY*10)/10, label:document.querySelector(".sc-viewer").getAttribute("aria-label"), open:!!document.querySelector(".sc-viewer[open]")}))()'
ab set viewport $W $H >/dev/null 2>&1
ab open "http://localhost:3000/proto/showcase" >/dev/null; ab wait 2600 >/dev/null
# run with: agent-browser --hide-scrollbars false (real classic scrollbar, measured in output as sbw)
ab eval "const s=document.createElement('style'); s.textContent='nextjs-portal{display:none!important} '; document.head.appendChild(s);
window.__cls=0; new PerformanceObserver(l=>l.getEntries().forEach(e=>{ if(!e.hadRecentInput) __cls+=e.value })).observe({type:'layout-shift',buffered:true});
window.__geom=()=>{const i=document.querySelector('.sc-b .sc-f[data-home] img').getBoundingClientRect(); const v=document.querySelector('.sc-viewer__fig img')?.getBoundingClientRect(); return JSON.stringify({sbw:innerWidth-document.documentElement.clientWidth, cw:document.documentElement.clientWidth, homeX:Math.round(i.left*10)/10, htmlOv:getComputedStyle(document.documentElement).overflowY, gutter:getComputedStyle(document.documentElement).scrollbarGutter, viewerImg: v? [v.left,v.top,v.width,v.height].map(n=>Math.round(n*10)/10).join(','):null})}; 1" >/dev/null
ab mouse move 120 $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1700 >/dev/null
echo "== ${W}x${H} after 2-step auto: $(ab eval "$Y") st=$(ab eval "document.querySelector('.sc-b').dataset.autoState")"
echo "closed geom: $(ab eval '__geom()')"
ab eval "window.__c0=__cls; document.querySelector('.sc-b .sc-f[data-home] .sc-shot').focus(); 1" >/dev/null; ab press Enter >/dev/null; ab wait 500 >/dev/null
echo "open: $(ab eval "$Y") geom: $(ab eval '__geom()') focus=$(ab eval "document.activeElement.getAttribute('aria-label')")"
ab mouse move $((W/2)) $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 300 >/dev/null; echo "wheel x1: $(ab eval "$Y")"
for i in 1 2 3 4 5 6 7 8; do ab mouse wheel 240 >/dev/null; done; ab mouse wheel -360 >/dev/null; ab wait 400 >/dev/null; echo "wheel x9 (down/up): $(ab eval "$Y")"
ab mouse move 30 30 >/dev/null; ab mouse wheel 300 >/dev/null; ab wait 300 >/dev/null; echo "wheel on backdrop: $(ab eval "$Y")"
for k in ArrowDown ArrowUp PageDown PageUp End Home; do ab press $k >/dev/null; done; ab wait 300 >/dev/null; echo "keys Arrow/Page/End/Home: $(ab eval "$Y")"
ab eval "document.activeElement.blur();1" >/dev/null; ab press Space >/dev/null; ab press PageDown >/dev/null; ab press ArrowDown >/dev/null; ab wait 300 >/dev/null; echo "Space/PageDown/ArrowDown w/o focused control: $(ab eval "$Y") focus=$(ab eval "document.activeElement.tagName")"
ab eval "document.querySelector('.sc-viewer__nav[aria-label=\"다음 화면\"]').focus();1" >/dev/null
ab press ArrowRight >/dev/null; ab wait 150 >/dev/null; echo "ArrowRight: $(ab eval "$Y")"
ab press ArrowLeft >/dev/null; ab press ArrowLeft >/dev/null; ab wait 150 >/dev/null; echo "ArrowLeft x2: $(ab eval "$Y")"
ab press Space >/dev/null; ab wait 150 >/dev/null; echo "Space on 다음 button (activates): $(ab eval "$Y")"
ab press Escape >/dev/null; ab wait 400 >/dev/null
echo "Esc close: $(ab eval "$Y") geom: $(ab eval '__geom()') focus=$(ab eval "document.activeElement.getAttribute('aria-label')") st=$(ab eval "document.querySelector('.sc-b').dataset.autoState")"
# Close button + backdrop
ab eval "document.querySelectorAll('.sc-b .sc-shot')[1].click();1" >/dev/null; ab wait 400 >/dev/null; ab click ".sc-viewer__close" >/dev/null; ab wait 300 >/dev/null; echo "close button: $(ab eval "$Y")"
ab eval "document.querySelectorAll('.sc-b .sc-shot')[5].click();1" >/dev/null; ab wait 400 >/dev/null; ab mouse move 20 $((H-20)) >/dev/null; ab mouse down >/dev/null; ab mouse up >/dev/null; ab wait 300 >/dev/null; echo "backdrop click: $(ab eval "$Y")"
# repeat 10x
ab eval "(async()=>{const d=document.querySelector('.sc-viewer'); for(let i=0;i<10;i++){ document.querySelectorAll('.sc-b .sc-shot')[i%7].click(); await new Promise(r=>setTimeout(r,120)); d.querySelector('.sc-viewer__close').click(); await new Promise(r=>setTimeout(r,80)); } return 1})()" >/dev/null
echo "after 10x open/close: $(ab eval "$Y") geom: $(ab eval '__geom()') CLS(open/close)=$(ab eval "(__cls-__c0).toFixed(4)")"
Y0=$(ab eval scrollY); ab mouse move 120 $((H/2)) >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 500 >/dev/null; echo "normal scroll after: $Y0 -> $(ab eval scrollY)"
