#!/bin/bash

echo "================================"
echo "   Starting Book Recommendation System"
echo "================================"

echo
echo "[1/4] Stopping any existing servers..."

# Function to kill process on port
kill_port() {
    local port=$1
    local pid=$(lsof -ti:$port)
    if [ ! -z "$pid" ]; then
        echo "Stopping process on port $port (PID: $pid)"
        kill -9 $pid 2>/dev/null || true
    fi
}

# Kill existing processes
kill_port 3000
kill_port 5000
kill_port 8000

sleep 2

echo
echo "[2/4] Starting Backend Server (Node.js)..."
cd backend
npm start &
BACKEND_PID=$!
cd ..
sleep 3

echo
echo "[3/4] Starting ML Recommendation Service (Python)..."
cd recommendation-service
python main.py &
ML_PID=$!
cd ..
sleep 3

echo
echo "[4/4] Starting Frontend (React)..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo
echo "================================"
echo "   All services started!"
echo "================================"
echo
echo "Frontend:     http://localhost:3000"
echo "Backend API:  http://localhost:5000"
echo "ML Service:   http://localhost:8000"
echo
echo "Process IDs:"
echo "Backend:  $BACKEND_PID"
echo "ML:       $ML_PID" 
echo "Frontend: $FRONTEND_PID"
echo
echo "To stop all services, run: kill $BACKEND_PID $ML_PID $FRONTEND_PID"
echo
echo "Press Ctrl+C to stop this script (services will continue running)"

# Wait for user interrupt
trap 'echo "Launcher stopped. Services are still running."; exit 0' INT
while true; do
    sleep 1
done
