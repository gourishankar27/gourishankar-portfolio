@echo off
setlocal
title G Shankar Studio - Phase 6 local review
cd /d "%~dp0"
set "STUDIO_HOME=%~dp0..\gourishankar-portfolio-phase-6-qa\private"
set "STUDIO_DRAFTS=%~dp0..\gourishankar-portfolio-phase-6-qa\empty"
set "STUDIO_OFFLINE=1"
set "STUDIO_PORT=3600"
set "PREVIEW_PORT=3601"
set "CANDIDATE_PORT=3602"
set "NEXT_TELEMETRY_DISABLED=1"
if not exist "node_modules\tsx" (
 echo Install Node.js 24 and run npm.cmd ci in the Phase 6 folder.
 pause
 exit /b 1
)
node --import tsx studio/cli.ts stop
if errorlevel 1 pause
endlocal
