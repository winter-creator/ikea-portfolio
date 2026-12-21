# final-qa.sh [base] — pre-deploy sequence (2026-12-21), one browser, strictly sequential. Each script runs with
# http://localhost:3000 swapped for [base] (default prod :3100), from a temp copy in its own folder.
B=${1:-http://localhost:3100}
R="$(cd "$(dirname "$0")/.." && pwd)"
run() { local s="$R/$1"; echo "######## $*"; shift; local d; d=$(dirname "$s"); local t="$d/.final-tmp.sh"; sed "s#http://localhost:3000#$B#g" "$s" > "$t"; (cd "$d" && bash "$t" "$@"); rm -f "$t"; }
run portfolio/walk.sh 1920 1080
run portfolio/walk.sh 1440 900
run portfolio/walk.sh 1536 730
run portfolio/checks.sh
run preview/int/heads.sh
run preview/int/rmall.sh
run preview/pay/rmint.sh
run preview/int/walk.sh 820 1000 /proto/portfolio
