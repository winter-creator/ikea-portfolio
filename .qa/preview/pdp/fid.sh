# fid.sh Y out — the PDP app at scale 1, inner page scrolled to Y, guides off; prints the screen rect
ab(){ agent-browser --session pdp "$@" 2>/dev/null; }
ab set viewport 1920 1300 >/dev/null
[ "$3" = "noopen" ] || { ab open "http://localhost:3000/proto/preview/refinement?opt=pdp" >/dev/null; ab wait 3500 >/dev/null; ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null; }
ab eval "(()=>{const sec=document.querySelector('.pvd');scrollTo(0,Math.ceil(scrollY+sec.getBoundingClientRect().top)-0);const a=sec.querySelector('.ikd');a.style.setProperty('--s','1');a.style.setProperty('--push','1');a.setAttribute('data-pushed','');a.removeAttribute('data-g');return 1})()" >/dev/null
ab wait 1500 >/dev/null
ab eval "(()=>{const a=document.querySelector('.pvd .ikd');a.removeAttribute('data-g');a.querySelector('.ikd-scroll').scrollTop=$1;return 1})()" >/dev/null
ab wait 400 >/dev/null
r=$(ab eval "(()=>{const r=document.querySelector('.pvd .ikd .ikd-page').getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round).join(',')})()")
ab screenshot "$2" >/dev/null; echo "$r"
