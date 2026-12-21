W=$1;H=$2;U=${3:-/proto/showcase}
ab(){ agent-browser --session usFin "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light no-preference >/dev/null
ab open "http://localhost:3000$U?at=us" >/dev/null; ab wait 3500 >/dev/null
echo "== $W x $H $U"
echo "stage01: $(ab eval "$(cat geo.js)")"
ab screenshot "fin-s1-$W.png" >/dev/null
echo "stage01 read-end: $(ab eval "(async()=>{const st=JSON.parse(document.querySelector('.us--final .usapr2').getAttribute('data-stage-y'));scrollTo(0,st.from);await new Promise(r=>setTimeout(r,600));return $(cat geo.js)})()")"
ab screenshot "fin-s1read-$W.png" >/dev/null
echo "stage02: $(ab eval "(async()=>{const st=JSON.parse(document.querySelector('.us--final .usapr2').getAttribute('data-stage-y'));scrollTo(0,st.to);await new Promise(r=>setTimeout(r,800));return $(cat geo.js)})()")"
ab screenshot "fin-s2-$W.png" >/dev/null
