# capture.sh [base] — OG image (Cover at rest, 1200×630) and apple-icon (app/icon.svg at 180×180) into scratch PNGs
cd "$(dirname "$0")/../../preview/pay" && . ./lib.sh; cd ../../portfolio/meta
B=${1:-http://localhost:3100}; O="$(pwd)/out"; mkdir -p "$O"; ROOT="$(cd ../../.. && pwd)"
ab set media light no-preference >/dev/null; ab set viewport 1600 840 >/dev/null
ab open "$B/proto/portfolio" >/dev/null; ab wait 7000 >/dev/null; ab eval "scrollTo(0,0);1" >/dev/null; sleep 2
ab screenshot "$O/og-1600x840.png" >/dev/null; echo "og: $(ab eval 'JSON.stringify({dpr:devicePixelRatio,w:innerWidth,h:innerHeight})')"
U=$(node -e "const s=require(\"fs\").readFileSync(process.argv[1],\"utf8\").replace(/width=\"64\" height=\"64\"/,\"width=\\\"180\\\" height=\\\"180\\\"\");console.log(\"data:text/html,\"+encodeURIComponent(\"<style>html,body{margin:0;background:#ffdb00}svg{display:block}</style>\"+s))" "$ROOT/app/icon.svg")
ab set viewport 180 180 >/dev/null
ab open "$U" >/dev/null; sleep 1
ab screenshot "$O/apple-180.png" >/dev/null; echo "icon: $(ab eval 'JSON.stringify({dpr:devicePixelRatio,w:innerWidth,img:document.images[0]&&document.images[0].naturalWidth})')"
ls -la "$O"
