#!/usr/bin/env bash
# .qa/run.sh <script> [args…] — the ONLY way to run project QA (CLAUDE.md "QA 실행 정책").
#  · one QA run at a time (lock .qa/.run.lock; a second run is refused, a stale lock from a killed run is cleared)
#  · one browser: agent-browser namespace ikea-portfolio, session ikea-qa, reused by every call (shim lib/bin)
#  · timeouts: each browser call QA_CMD_TIMEOUT (90 s), the whole run QA_TIMEOUT (1200 s)
#  · the browser is closed on exit, error, Ctrl-C or timeout (trap); leftovers of a killed run are cleaned first
set -u
QA="$(cd "$(dirname "$0")" && pwd)"
[ $# -ge 1 ] || { echo "usage: .qa/run.sh <script.sh|script.js> [args]" >&2; exit 2; }
LOCK="$QA/.run.lock"
if ! mkdir "$LOCK" 2>/dev/null; then
  old=$(cat "$LOCK/pid" 2>/dev/null)
  if [ -n "$old" ] && kill -0 "$old" 2>/dev/null; then echo "qa: another QA run is active (pid $old) — not starting a second one" >&2; exit 3; fi
  echo "qa: clearing the stale lock of a stopped run (pid ${old:-?})" >&2; rm -rf "$LOCK"; mkdir "$LOCK" || exit 3
fi
echo $$ > "$LOCK/pid"
export QA_AB_REAL="${QA_AB_REAL:-$(command -v agent-browser)}"
export AGENT_BROWSER_NAMESPACE="${QA_NS:-ikea-portfolio}" QA_SESSION="${QA_SESSION:-ikea-qa}"
export PATH="$QA/lib/bin:$PATH"
done_=0
finish() { [ $done_ = 1 ] && return; done_=1; timeout 30 "$QA_AB_REAL" --session "$QA_SESSION" close >/dev/null 2>&1; bash "$QA/cleanup.sh" >/dev/null 2>&1; rm -rf "$LOCK"; }
trap finish EXIT; trap 'exit 130' INT TERM HUP
bash "$QA/cleanup.sh" >/dev/null 2>&1   # leftovers of an earlier, interrupted run
s="$1"; shift
cd "$(dirname "$s")" && s="$(basename "$s")" && case "$s" in *.js) cmd=(node "$s") ;; *) cmd=(bash "$s") ;; esac
timeout --kill-after=10 "${QA_TIMEOUT:-1200}" "${cmd[@]}" "$@"
