# final-qa2.sh [base] [path] — pre-deploy sequence on the production root (2026-12-21). One browser, sequential.
# Every script runs from a temp copy with http://localhost:3000 → [base], and /proto/portfolio + /proto/preview → [path].
B=${1:-http://localhost:3100}; P=${2:-/}
R="$(cd "$(dirname "$0")/.." && pwd)"
run() { local s="$R/$1"; echo "######## $*"; shift; local d; d=$(dirname "$s"); local t="$d/.final-tmp.sh";
  sed "s#http://localhost:3000/proto/portfolio#$B$P#g; s#http://localhost:3000/proto/preview\"#$B$P\"#g; s#http://localhost:3000#$B#g" "$s" > "$t"; (cd "$d" && bash "$t" "$@"); rm -f "$t"; }
run portfolio/root.sh "$B"
run portfolio/walk.sh 1920 1080
run portfolio/walk.sh 1440 900
run portfolio/walk.sh 1536 730
run portfolio/checks.sh
run preview/int/heads.sh
run preview/int/rmall.sh
run preview/pay/rmint.sh
run preview/int/use.sh 1920 1080
run preview/int/walk.sh 820 1000 "$P"
