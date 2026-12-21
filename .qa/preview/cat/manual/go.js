// jump to Category step 02 (room) and report the room scroller rect
(async()=>{const c=document.querySelector('.pvc');const r=c.querySelector('.pvp-railtrack');const n=3;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+1*L)+2);})();1
