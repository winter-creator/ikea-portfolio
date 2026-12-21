# runner self-test: two legacy-style session names → must be one browser instance; prints the test browser version
agent-browser --session aaa open about:blank 2>&1 | grep -iE "behind|CVE|launched" | cut -c1-160
agent-browser --session bbb eval 'navigator.userAgent.match(/(Head[a-z]*)?Chrome\/[\d.]+/)[0]' 2>/dev/null
echo "during run:"; bash ../../status.sh | grep -E "test chrome|daemons"
[ "${1:-}" = "hang" ] && sleep 60
exit 0
