#!/bin/bash

# Face Search System - Start Script

echo "========================================="
echo "   Face Search System"
echo "========================================="
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating one..."
    python3 -m venv venv
    echo "Virtual environment created!"
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Check if dependencies are installed
if ! python -c "import fastapi" 2>/dev/null; then
    echo ""
    echo "Dependencies not installed. Installing..."
    pip install -r requirements.txt
    echo "Dependencies installed!"
fi

# Create data directories if they don't exist
mkdir -p data/images data/vector_db data/images/temp

echo ""
echo "Starting Face Search System..."
echo ""
echo "Access the application at:"
echo "  Web UI:  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the server
cd backend
python main.py

