# icons.sh [base] — favicon / svg / apple icon / OG decode + head tags on / and /proto/portfolio; tab-size render shot
cd "$(dirname "$0")/../../preview/pay" && . ./lib.sh; cd ../../portfolio/meta
B=${1:-http://localhost:3100}
ab set viewport 1280 800 >/dev/null
for p in / /proto/portfolio; do ab open "$B$p" >/dev/null; ab wait 4000 >/dev/null
  echo "== icons $p"; ab eval "$(cat icons.js)" >/dev/null; await_res 20; done
ab open "$B/proto" >/dev/null; ab wait 1500 >/dev/null
ab eval "(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#dee1e6;display:flex;gap:24px;align-items:center;padding:24px';d.innerHTML=[16,32,48].map(s=>'<img src=/favicon.ico width='+s+' height='+s+'>').join('')+'<img src=/icon.svg width=32 height=32><img src=/apple-icon.png width=60 height=60>';document.body.append(d);return 1})()" >/dev/null
ab wait 1500 >/dev/null; ab screenshot icons-tab.png >/dev/null && echo "shot icons-tab.png"
echo "errors: $(ab errors 2>&1 | head -c 400)"; echo "console: $(ab console 2>&1 | grep -iE 'error|warn|fail' | head -6)"
