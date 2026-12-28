@echo off
setlocal
cd /d "%~dp0"
set "STUDIO_PROFILE=review"
set "STUDIO_HOME=%LOCALAPPDATA%\GShankarPortfolio\Review8\studio"
set "STUDIO_DRAFTS=%LOCALAPPDATA%\GShankarPortfolio\Review8\empty"
set "STUDIO_OFFLINE=1"
set "STUDIO_PORT=3800"
set "PREVIEW_PORT=3801"
set "CANDIDATE_PORT=3802"
set "TEMP=%LOCALAPPDATA%\GShankarPortfolio\Review8\temp"
if not exist "%TEMP%" mkdir "%TEMP%"
set "TMP=%TEMP%"
set "NEXT_TELEMETRY_DISABLED=1"
if not exist "node_modules\tsx" (
 echo Install Node.js 24 and run npm.cmd ci in this folder.
 pause
 exit /b 1
)
node --import tsx studio/cli.ts open
if errorlevel 1 pause
endlocal
