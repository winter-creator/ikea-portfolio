# flowcheck.sh — ?flow=1: the confirmed Payment part renders above the Closing stage (height, stage count, closing top)
ab(){ agent-browser "$@" 2>/dev/null; }
ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/closing?v=h&flow=1" >/dev/null; ab wait 5000 >/dev/null
ab eval '(()=>{const h=document.querySelector("[data-pvh]");return JSON.stringify({pvH:h?.offsetHeight,parts:h?.children.length,payTitle:h?.querySelector("h2,h3")?.textContent?.slice(0,40),clTop:document.querySelector(".cl").offsetTop})})()'
ab eval 'scrollTo(0,document.querySelector("[data-pvh]").offsetTop+innerHeight*2);1' >/dev/null; sleep 2; ab screenshot flow-pay.png >/dev/null
echo "errors: $(ab errors 2>&1 | head -c 300)"
