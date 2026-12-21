# Payment QA suite — run ONLY as: bash .qa/run.sh .qa/preview/pay/suite.sh [part…]
# Sequential, one browser (the runner's ikea-qa session, reused). Parts: fid (Figma match), flow (five fwd/rev + PDP →
# Payment push, 3 viewports; pair + use + flow at 1920), hand (hand-over, input, simulated pay, no network), rm (Reduced
# Motion), reg (earlier parts: PDP five-stage on opt=pdp + earlier parts' line heads). Resources sampled after each part.
set -u
cd "$(dirname "$0")"
parts=${*:-fid flow hand rm reg}
VP=("1920 1080" "1440 900" "1536 730")
for p in $parts; do
  t0=$(date +%s)
  case $p in
    fid) bash fid.sh 1920 1080 ;;
    fid2) bash fid2.sh 1920 1080 ;;
    geo) bash geo.sh 1920 1080 ;;
    flow) for v in "${VP[@]}"; do bash qa.sh $v "qgrp=five&qdm=guide"; done; bash qa.sh 1920 1080 "qgrp=pair&qdm=guide"; bash qa.sh 1920 1080 "qgrp=five&qdm=use"; bash qa.sh 1920 1080 "qgrp=five&qdm=flow" ;;
    hand) bash hand.sh 1920 1080 ;;
    rm) bash rm.sh 1920 1080 ;;
    cont) bash cont.sh 1920 1080 ;;
    flow1) bash qa.sh 1920 1080 "qgrp=five&qdm=guide" ;;
    reg) (cd ../pdp && bash qa.sh 1920 1080 "grp=five&ddm=guide" && bash reg.sh) ;;
    *) echo "unknown part $p" >&2 ;;
  esac
  echo "[part $p: $(( $(date +%s) - t0 )) s] [resources] $(bash ../../status.sh | grep -E 'test chrome|RAM|CPU' | tr '\n' ' ')"
done
