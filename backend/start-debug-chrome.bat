@echo off
echo Iniciando Chrome com Remote Debugging...
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" ^
  --remote-debugging-port=9222 ^
  --user-data-dir="C:\ChromeDebugProfile"
echo.
echo Chrome iniciado! Aguarde alguns segundos e acesse:
echo http://127.0.0.1:9222/json/version
echo.
pause
