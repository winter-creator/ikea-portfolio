# PDP QA suite — run ONLY as: bash .qa/run.sh .qa/preview/pdp/suite.sh [part…]
# Sequential, one browser (the runner's ikea-qa session is reused: each step sets its viewport and reopens the page).
# Same coverage as the earlier parallel runs. Parts: flow (five-stage fwd/rev + push, 3 viewports), l15 (line 15 per
# frame, 3 viewports), head (Stage 01, copy a at 3 viewports + b/c at 1920), reg (earlier parts' line heads),
# hand (hand-over on 15), rm (Reduced Motion). Resources are sampled after every part (status.sh, browser open).
set -u
parts=${*:-flow l15 head reg hand rm}
VP=("1920 1080" "1440 900" "1536 730")
for p in $parts; do
  case $p in
    flow) for v in "${VP[@]}"; do bash qa.sh $v "grp=five&ddm=guide"; done ;;
    l15) for v in "${VP[@]}"; do bash l15.sh $v ""; done ;;
    head) for v in "${VP[@]}"; do bash head.sh $v "" a; done; bash head.sh 1920 1080 "pq=b" b; bash head.sh 1920 1080 "pq=c" c ;;
    reg) bash reg.sh ;;
    hand) bash hand.sh 1920 1080 ;;
    rm) bash rm.sh 1920 1080 ;;
    *) echo "unknown part $p" >&2 ;;
  esac
  echo "[resources after $p] $(bash ../../status.sh | grep -E 'test chrome|RAM' | tr '\n' ' ')"
done
