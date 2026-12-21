cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../figma-sync
ab set viewport 1800 1000 >/dev/null; ab open "file:///$(pwd -W)/caps-${1:-1}.html" >/dev/null; ab wait 3000 >/dev/null
ab eval 'document.body.style.display="flex";document.body.style.gap="20px";1' >/dev/null; sleep 1; ab screenshot "$(pwd)/view-${1:-1}.png" >/dev/null; echo ok
