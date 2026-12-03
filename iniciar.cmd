@echo off
setlocal
set "ROOT=%~dp0"
set "NODE_HOME=%ROOT%runtime\win-x64\node"

if not exist "%NODE_HOME%\npm.cmd" (
  echo Runtime Node.js portatil nao encontrado em "%NODE_HOME%".
  pause
  exit /b 1
)

if not exist "%ROOT%runtime\win-x64\python\python.exe" (
  echo Runtime Python portatil nao encontrado dentro de runtime\win-x64.
  pause
  exit /b 1
)

if not exist "%ROOT%node_modules\vite\bin\vite.js" (
  echo Dependencias do front nao encontradas em node_modules.
  pause
  exit /b 1
)

set "PATH=%NODE_HOME%;%PATH%"

start "O que devo ler - API" /D "%ROOT%" "%ComSpec%" /k ""%NODE_HOME%\npm.cmd" run api:dev"
start "O que devo ler - Vite" /D "%ROOT%" "%ComSpec%" /k ""%NODE_HOME%\npm.cmd" run dev -- --host 127.0.0.1 --strictPort"

powershell.exe -NoProfile -Command "Start-Sleep -Seconds 3"
start "" "http://127.0.0.1:5173"
