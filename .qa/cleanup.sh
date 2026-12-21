#!/usr/bin/env bash
# .qa/cleanup.sh — remove what project QA left behind (run after an interrupted QA / Esc, or any time).
# Touches only: agent-browser sessions in the project namespace, headless test Chrome whose agent-browser daemon is
# gone (temp profile agent-browser-chrome-*, orphaned), and unused agent-browser temp profiles. Never the user's Chrome.
QA_NS=${QA_NS:-ikea-portfolio}
REAL=${QA_AB_REAL:-$(command -v agent-browser)}
[ -n "$REAL" ] && AGENT_BROWSER_NAMESPACE=$QA_NS timeout 30 "$REAL" close --all >/dev/null 2>&1
powershell.exe -NoProfile -Command '
$p = Get-CimInstance Win32_Process
$ids = @{}; $p | ForEach-Object { $ids[[int]$_.ProcessId] = $_ }
$orph = $p | Where-Object { $_.Name -match "chrome" -and $_.CommandLine -match "agent-browser-chrome-" } | Where-Object {
  $q = $_; $root = $null
  while ($q -and $q.Name -match "chrome") { $root = $q; $q = $ids[[int]$q.ParentProcessId] }
  -not ($q -and $q.Name -match "agent-browser")
}
$orph | ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch {} }
Start-Sleep -Milliseconds 800
$live = (Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match "agent-browser-chrome-" }).CommandLine -join " "
$rm = 0; Get-ChildItem $env:TEMP -Directory -Filter "agent-browser-chrome-*" -ErrorAction SilentlyContinue | Where-Object { $live -notmatch [regex]::Escape($_.Name) } | ForEach-Object { try { Remove-Item $_.FullName -Recurse -Force -ErrorAction Stop; $rm++ } catch {} }
$t = Get-CimInstance Win32_Process | Where-Object { $_.Name -match "chrome" -and $_.CommandLine -match "agent-browser-chrome-" }
"qa-cleanup: orphan test chrome stopped=" + @($orph).Count + ", temp profiles removed=" + $rm + ", test chrome left=" + @($t).Count + " (instances " + @($t | Where-Object { $_.CommandLine -notmatch "--type=" }).Count + ")"
'
