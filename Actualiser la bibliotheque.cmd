@echo off
rem Actualisation locale : reconstruit le catalogue sans modifier les dessins.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\Build-Catalog.ps1"
if errorlevel 1 (
  echo.
  echo Echec : consultez le message ci-dessus avant de publier.
  pause
  exit /b 1
)
echo.
echo Bibliotheque actualisee. Vous pouvez ouvrir index.html.
pause