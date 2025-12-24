@echo off

REM Face Search System - Start Script (Windows)

echo =========================================
echo    Face Search System
echo =========================================
echo.

REM Check if virtual environment exists
if not exist "venv\" (
    echo Virtual environment not found. Creating one...
    python -m venv venv
    echo Virtual environment created!
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Check if dependencies are installed
python -c "import fastapi" 2>nul
if errorlevel 1 (
    echo.
    echo Dependencies not installed. Installing...
    pip install -r requirements.txt
    echo Dependencies installed!
)

REM Create data directories if they don't exist
if not exist "data\images\" mkdir data\images
if not exist "data\vector_db\" mkdir data\vector_db
if not exist "data\images\temp\" mkdir data\images\temp

echo.
echo Starting Face Search System...
echo.
echo Access the application at:
echo   Web UI:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the server
cd backend
python main.py

