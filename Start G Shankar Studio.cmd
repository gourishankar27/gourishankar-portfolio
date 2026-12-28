@echo off
setlocal
cd /d "%~dp0"
for %%I in (".") do set "STUDIO_FOLDER=%%~nxI"
if /i "%STUDIO_FOLDER%"=="gourishankar-portfolio-phase-6" goto review
title G Shankar Studio
set "STUDIO_HOME=%LOCALAPPDATA%\GShankarStudioPhase4"
set "STUDIO_PORT=3400"
set "PREVIEW_PORT=3401"
set "CANDIDATE_PORT=3402"
goto launch
:review
title G Shankar Studio - Phase 6 local review
set "STUDIO_HOME=%~dp0..\gourishankar-portfolio-phase-6-qa\private"
set "STUDIO_DRAFTS=%~dp0..\gourishankar-portfolio-phase-6-qa\empty"
set "STUDIO_OFFLINE=1"
set "STUDIO_PORT=3600"
set "PREVIEW_PORT=3601"
set "CANDIDATE_PORT=3602"
set "NEXT_TELEMETRY_DISABLED=1"
:launch
where node.exe >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 and run npm.cmd ci in this folder.
 pause
 exit /b 1
)
if not exist "node_modules\tsx" (
 echo Install Node.js 24 and run npm.cmd ci in this folder.
 pause
 exit /b 1
)
node --import tsx studio/cli.ts open
if errorlevel 1 pause
endlocal
