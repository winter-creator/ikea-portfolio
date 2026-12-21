. ./lib.sh; open_pay ${1:-1920} ${2:-1080} "qdm=guide"
ab eval "$(cat hand.js)" >/dev/null; echo "hand"; await_res 20
