# A+R2 Content Peek geometry: arrival / Stage 01 last reading / Stage 02, per viewport and peek
ab(){ agent-browser --session usP "$@" 2>/dev/null; }
for V in "1920 1080" "1440 900" "1536 730"; do set -- $V
 ab set viewport $1 $2 >/dev/null; ab set media light no-preference >/dev/null
 for PK in 64 96 128; do
  ab open "http://localhost:3000/proto/user-survey/refinement?opt=apr2&peek=$PK&dim=0.3&at=us" >/dev/null; ab wait 2600 >/dev/null
  echo "== $1x$2 peek $PK"
  echo "arrival: $(ab eval "$(cat measure-apr2.js)")"
  ab eval 'scrollTo(0,JSON.parse(document.querySelector(".usapr2").dataset.stageY).from)' >/dev/null; ab wait 600 >/dev/null
  echo "stage1-last-read: $(ab eval "$(cat measure-apr2.js)")"
  ab eval 'scrollTo(0,JSON.parse(document.querySelector(".usapr2").dataset.stageY).to)' >/dev/null; ab wait 600 >/dev/null
  echo "stage2: $(ab eval "$(cat measure-apr2.js)")"
 done
done
