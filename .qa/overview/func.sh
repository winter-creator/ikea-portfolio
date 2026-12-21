#!/bin/bash
S="--session task-3c9d344f16a4"; ab(){ agent-browser $S "$@" 2>/dev/null; }
U="http://localhost:3000/proto/overview/refinement"
ab set media light no-preference >/dev/null 2>&1
ab set viewport 1920 1080 >/dev/null
ab open "$U?opt=image" >/dev/null; ab wait 2600 >/dev/null
ab eval "window.__cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__cls+=e.value})).observe({type:'layout-shift',buffered:true});1" >/dev/null
ab mouse move 400 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null
echo "auto step1 (Cover): scrollY=$(ab eval scrollY) live=$(ab eval "document.querySelector('.hy-cover').dataset.live")"
ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null
echo "auto step2 (Showcase): scrollY=$(ab eval scrollY) q=$(ab eval "document.querySelector('.sc-b').style.getPropertyValue('--q')") state=$(ab eval "document.querySelector('.sc-b').dataset.autoState")"
ab eval "document.querySelectorAll('.sc-b .sc-shot')[3].click();1" >/dev/null; ab wait 500 >/dev/null
echo "viewer open: $(ab eval "!!document.querySelector('.sc-viewer[open]')") htmlOverflow=$(ab eval "getComputedStyle(document.documentElement).overflowY")"
ab press Escape >/dev/null; ab wait 400 >/dev/null
echo "viewer closed: $(ab eval "!document.querySelector('.sc-viewer[open]')") focus=$(ab eval "document.activeElement.getAttribute('aria-label')")"
# image reveal state on entry
ab eval "scrollTo(0,document.querySelector('.ovr-host [data-ovr]').getBoundingClientRect().top+scrollY);1" >/dev/null; ab wait 1500 >/dev/null
echo "image reveal: $(ab eval "document.querySelector('.ovr-im__fig').dataset.reveal") imgTf=$(ab eval "document.querySelector('.ovr-im__fig img').style.transform")"
# switch option with viewport centre inside the Overview
ab eval "scrollBy(0,150);1" >/dev/null; ab wait 300 >/dev/null
REL='(()=>{const b=document.querySelector(".ovr-host [data-ovr]").getBoundingClientRect();return ((innerHeight/2-b.top)/b.height).toFixed(4)})()'
echo "rel before (image): $(ab eval "$REL")"
for o in "01 Editorial" "04 Narrative" "Original" "02 Brand-led"; do ab find text "$o" click >/dev/null 2>&1 || ab eval "[...document.querySelectorAll('.ovr-panel__list button')].find(b=>b.textContent==='$o').click();1" >/dev/null; ab wait 500 >/dev/null; echo "  after $o: rel=$(ab eval "$REL") url=$(ab eval "location.search")"; done
echo "CLS total: $(ab eval "__cls.toFixed(4)")"
# panel hide / reopen
ab eval "[...document.querySelectorAll('.ovr-panel button')].find(b=>b.textContent==='숨기기').click();1" >/dev/null; ab wait 200 >/dev/null
echo "panel hidden: $(ab eval "!document.querySelector('.ovr-panel') && !!document.querySelector('.ovr-panel__show')")"
ab eval "document.querySelector('.ovr-panel__show').click();1" >/dev/null; ab wait 200 >/dev/null; echo "panel reopened: $(ab eval "!!document.querySelector('.ovr-panel')")"
# reduced motion
ab set media light reduced-motion >/dev/null
for o in image narrative; do ab open "$U?opt=$o" >/dev/null; ab wait 2500 >/dev/null; ab eval "scrollTo(0,document.querySelector('.ovr-host [data-ovr]').getBoundingClientRect().top+scrollY);1" >/dev/null; ab wait 600 >/dev/null
 echo "RM $o: reveal=$(ab eval "document.querySelector('[data-reveal]')?.dataset.reveal||'none'") clip=$(ab eval "getComputedStyle(document.querySelector('.ovr-im__fig,.ovr-na__line')).clipPath") line=$(ab eval "document.querySelector('.ovr-na__line')?getComputedStyle(document.querySelector('.ovr-na__line')).transform:'-'") imgTf=$(ab eval "document.querySelector('.ovr-im__fig img')?.style.transform||'-'") formationQ=$(ab eval "document.querySelector('.sc-b').style.getPropertyValue('--q')")"; done
ab set media light no-preference >/dev/null
# 390
ab set viewport 390 844 >/dev/null
for o in original editorial brand image narrative; do ab open "$U?opt=$o&at=overview" >/dev/null; ab wait 2200 >/dev/null; echo "390 $o: hOverflow=$(ab eval "document.documentElement.scrollWidth-document.documentElement.clientWidth") secH=$(ab eval "Math.round(document.querySelector('.ovr-host [data-ovr]').getBoundingClientRect().height)")"; ab screenshot "C:/Users/PC/OneDrive/바탕 화면/IKEA portfolio/.qa/overview/shots/${o}_390x844.png" >/dev/null; done
echo "errors: $(ab errors 2>&1 | head -c 400)"
echo "console: $(ab console 2>&1 | grep -iE 'error|hydrat' | head -5)"
# confirmed page still OK
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/showcase" >/dev/null; ab wait 2500 >/dev/null
ab mouse move 400 540 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1900 >/dev/null; ab mouse wheel 120 >/dev/null; ab wait 1800 >/dev/null
echo "confirmed /proto/showcase auto: scrollY=$(ab eval scrollY) ovVisible=$(ab eval "document.querySelector('.ov').getBoundingClientRect().height")"
