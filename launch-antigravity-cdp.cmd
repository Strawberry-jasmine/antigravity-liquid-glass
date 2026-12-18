@echo off
setlocal
if not defined AG_EXE (
  if exist "%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe" (
    set "AG_EXE=%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe"
  ) else if exist "%ProgramFiles%\Antigravity\Antigravity.exe" (
    set "AG_EXE=%ProgramFiles%\Antigravity\Antigravity.exe"
  )
)
if not defined AG_EXE (
  echo Antigravity.exe not found in default locations.
  echo Set AG_EXE to your Antigravity.exe path and retry.
  pause
  exit /b 1
)
if not exist "%AG_EXE%" (
  echo Antigravity.exe not found at "%AG_EXE%"
  pause
  exit /b 1
)
tasklist /FI "IMAGENAME eq Antigravity.exe" /FO CSV /NH 2>nul | find /I "Antigravity.exe" >nul
if %errorlevel%==0 (
  echo [Notice] Antigravity.exe is already running.
  echo Due to Electron's single-instance lock, if it was NOT started with CDP flags,
  echo please fully quit Antigravity ^(including the system tray icon^) and run this launcher again.
)
start "" "%AG_EXE%" --remote-debugging-address=127.0.0.1 --remote-debugging-port=0 %*
endlocal
