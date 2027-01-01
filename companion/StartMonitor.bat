@echo off
setlocal
cd /d "%~dp0"
set "PYTHON=python"
if exist "%LOCALAPPDATA%\Programs\IdleObeliskMinerBot\.venv\Scripts\python.exe" set "PYTHON=%LOCALAPPDATA%\Programs\IdleObeliskMinerBot\.venv\Scripts\python.exe"
if exist "..\.venv\Scripts\python.exe" set "PYTHON=..\.venv\Scripts\python.exe"
"%PYTHON%" -B pc\monitor.py %*
if errorlevel 1 pause
