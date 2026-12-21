. ./lib.sh; ab set media light reduced-motion >/dev/null; open_pay ${1:-1920} ${2:-1080} "qdm=guide"
ab eval "$(cat rm.js)" >/dev/null; echo "rm"; await_res 20
ab set media light no-preference >/dev/null
