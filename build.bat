@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul && (py build.py & goto end)
where python >nul 2>nul && (python build.py & goto end)
where node >nul 2>nul && (node build.js & goto end)
echo 找不到 Python 或 Node.js，請先安裝其中一個（https://www.python.org/downloads/ ）
:end
pause
