@echo off
setlocal
cd /d "%~dp0"
set "STUDIO_PROFILE=owner"
set "STUDIO_OFFLINE=0"
set "STUDIO_HOME=%LOCALAPPDATA%\GShankarStudioPhase4"
set "STUDIO_DRAFTS=%LOCALAPPDATA%\GShankarPortfolio\Owner\empty"
set "STUDIO_PORT=3400"
set "PREVIEW_PORT=3401"
set "CANDIDATE_PORT=3402"
set "NEXT_TELEMETRY_DISABLED=1"
node --import tsx studio/cli.ts open
if errorlevel 1 pause
endlocal
