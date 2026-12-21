# scrub.sh — Category 11 → PLP push, scroll-scrubbed frames (u = 0 … 1) at 1920×1080
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../r9
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 7000 >/dev/null
ab eval '(function(){var c=document.querySelector(".pvc .pvp-railtrack");var n=+getComputedStyle(c).getPropertyValue("--n");var top=Math.ceil(scrollY+c.getBoundingClientRect().top);var L=(c.offsetHeight-innerHeight)/n;window.__st0=Math.ceil(top+(n-1)*L)+2;window.__st1=Math.ceil(scrollY+document.querySelector(".pvl").getBoundingClientRect().top);return "st "+__st0+" "+__st1})()'
for U in 0 0.1 0.2 0.3 0.45 0.7; do ab eval "scrollTo(0,Math.round(__st0+$U*(__st1-__st0)));1" >/dev/null; sleep 0.9; ab eval "'y '+scrollY+' t '+getComputedStyle(document.querySelector('.pvl .ikp')).getPropertyValue('--from-t')"; ab screenshot "$(pwd)/shots/scrub-$U.png" >/dev/null; done; echo ok
