@echo off
title G Shankar Studio - Phase 4
setlocal
set "STUDIO_HOME=%LOCALAPPDATA%\GShankarStudioPhase4"
set "STUDIO_PORT=3400"
set "PREVIEW_PORT=3401"
set "CANDIDATE_PORT=3402"
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 and run npm.cmd ci in this folder.
 pause
 exit /b 1
)
if not exist "node_modules\tsx" (
 echo Install dependencies first with npm.cmd ci
 pause
 exit /b 1
)
node --import tsx studio/cli.ts open
if errorlevel 1 pause
endlocal
