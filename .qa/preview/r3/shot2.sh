# shot2.sh query step innerY out
Q=$1; K=$2; Y=$3; OUT=$4
ab(){ agent-browser --session pr3 "$@" 2>/dev/null; }
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/preview/refinement?$Q" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.querySelector(".usr-panel__head button")?.click();1' >/dev/null
ab eval "const c=document.querySelector('.pvl'),r=c.querySelector('.pvp-railtrack'),L=(r.offsetHeight-innerHeight)/3;scrollTo(0,Math.ceil(scrollY+r.getBoundingClientRect().top+$K*L)+2);1" >/dev/null
ab wait 2600 >/dev/null
[ "$Y" != "0" ] && ab eval "const p=document.querySelector('.pvl .ikp-scroll');p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));p.scrollTop=$Y;1" >/dev/null && ab wait 500 >/dev/null
ab screenshot "$OUT" >/dev/null
node -e "require('sharp')('$OUT').extract({left:960,top:80,width:520,height:920}).toFile('$OUT'.replace('.png','-dev.png'))"
