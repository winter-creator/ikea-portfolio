#!/usr/bin/env bash
# .qa/status.sh — test browser instances vs child processes, QA lock, CPU / RAM (read-only)
L="$(dirname "$0")/.run.lock"; [ -d "$L" ] && echo "qa lock: pid $(cat "$L/pid" 2>/dev/null)" || echo "qa lock: none"
powershell.exe -NoProfile -Command '
$p = Get-CimInstance Win32_Process; $c = $p | Where-Object Name -match "chrome"
$t = $c | Where-Object { $_.CommandLine -match "agent-browser-chrome-" }; $u = $c | Where-Object { $_.CommandLine -notmatch "agent-browser-chrome-" }
"test chrome: instances " + @($t | Where-Object { $_.CommandLine -notmatch "--type=" }).Count + " / processes " + @($t).Count + " / " + [math]::Round(($t | Measure-Object WorkingSetSize -Sum).Sum/1MB) + " MB"
"user chrome (not touched): instances " + @($u | Where-Object { $_.CommandLine -notmatch "--type=" }).Count + " / processes " + @($u).Count
"agent-browser daemons: " + @($p | Where-Object Name -match "agent-browser").Count
$o = Get-CimInstance Win32_OperatingSystem
"RAM {0:N1} / {1:N1} GB, CPU {2}%" -f (($o.TotalVisibleMemorySize-$o.FreePhysicalMemory)/1MB), ($o.TotalVisibleMemorySize/1MB), (Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average'
