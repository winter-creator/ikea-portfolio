. ./lib.sh; W=$1; H=$2; Q=$3
open_pay $W $H "$Q"; G=$(echo "$Q" | grep -o 'qgrp=[a-z]*' | cut -d= -f2)
ab eval "window.__grp='$G';$(cat qa.js)" >/dev/null
echo "flow $W x $H $Q"; await_res 90
