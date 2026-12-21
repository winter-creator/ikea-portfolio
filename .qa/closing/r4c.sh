# r4c.sh [base] — R4-C final frame only (curl check).
cd "$(dirname "$0")"
ab(){ agent-browser "$@" 2>/dev/null; }
ab set viewport 1920 1080 >/dev/null
ab open "${1:-http://localhost:3000}/proto/closing?v=r4c&at=end" >/dev/null; ab wait 1500 >/dev/null; ab screenshot r4-1920-r4c-end.png >/dev/null; echo done
