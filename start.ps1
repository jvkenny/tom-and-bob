# Tom & Bob Conversation Loop - Startup Script

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Tom & Bob Conversation Loop" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
Write-Host "Checking for Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "Found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Python is not installed or not in PATH!" -ForegroundColor Red
    Write-Host "Please install Python from https://www.python.org/" -ForegroundColor Red
    pause
    exit 1
}

# Check if Ollama is installed
Write-Host "Checking for Ollama..." -ForegroundColor Yellow
try {
    $ollamaVersion = ollama --version 2>&1
    Write-Host "Found: $ollamaVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Ollama is not installed or not in PATH!" -ForegroundColor Red
    Write-Host "Please install Ollama from https://ollama.ai/" -ForegroundColor Red
    pause
    exit 1
}

# Check if virtual environment exists
if (-Not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "Virtual environment created!" -ForegroundColor Green
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

# Install/Update requirements
Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt --quiet
Write-Host "Dependencies installed!" -ForegroundColor Green

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Starting Application..." -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "The Flask server will start Ollama automatically." -ForegroundColor Yellow
Write-Host "Once started, open your browser to:" -ForegroundColor Yellow
Write-Host "  http://localhost:5000" -ForegroundColor Green -BackgroundColor Black
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the Flask server
python server.py
