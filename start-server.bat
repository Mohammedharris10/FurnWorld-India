@echo off
echo ========================================
echo   FURNWORLD INDIA Admin Website
echo ========================================
echo.
echo Starting server...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Or use one of the alternative methods below:
    echo.
    echo Alternative 1 - Python:
    echo   python -m http.server 3000
    echo.
    echo Alternative 2 - PHP:
    echo   php -S localhost:3000
    echo.
    pause
    exit /b 1
)

REM Start the server
node server.js

