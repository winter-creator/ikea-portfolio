. ./lib.sh; open_pay ${1:-1920} ${2:-1080} "qdm=guide"
ab eval "$(cat cont.js)" >/dev/null; sleep 3.4; ab screenshot shots/push-mid.png >/dev/null; echo "cont"; await_res 10
