// go(k): PLP stage k (-1 = head) by direct scroll
window.__go=(k)=>{const c=document.querySelector(".pvl");const r=c.querySelector(".pvp-railtrack");if(k<0){scrollTo(0,Math.ceil(scrollY+c.getBoundingClientRect().top));return}const n=3;const top=Math.ceil(scrollY+r.getBoundingClientRect().top);const L=(r.offsetHeight-innerHeight)/n;scrollTo(0,Math.ceil(top+k*L)+2)};1
