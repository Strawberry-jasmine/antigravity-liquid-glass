@echo off
setlocal
set "AG_EXE=%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe"
if not exist "%AG_EXE%" (
  echo Antigravity.exe not found at "%AG_EXE%"
  exit /b 1
)
start "" "%AG_EXE%" --remote-debugging-address=127.0.0.1 --remote-debugging-port=0 %*
endlocal
