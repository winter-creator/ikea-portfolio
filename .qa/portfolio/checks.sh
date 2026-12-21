# checks.sh — portfolio page: font (1920), guide clear/restore (1920), Reduced Motion still (1920), ≤900 still (820)
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../portfolio
U="http://localhost:3000/proto/portfolio"
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "$U" >/dev/null; ab wait 6000 >/dev/null
echo "== font"; ab eval "$(cat font.js)" >/dev/null; await_res 30
echo "== guide"; ab eval "$(cat guide.js)" >/dev/null; await_res 60
ab set media light reduced-motion >/dev/null; ab open "$U" >/dev/null; ab wait 6000 >/dev/null
echo "== reduced 1920"; ab eval "$(cat still.js)" >/dev/null; await_res 90
ab set media light no-preference >/dev/null; ab set viewport 820 1000 >/dev/null; ab open "$U" >/dev/null; ab wait 6000 >/dev/null
echo "== narrow 820"; ab eval "$(cat still.js)" >/dev/null; await_res 90
echo "errors: $(ab errors 2>&1 | head -c 400)"
