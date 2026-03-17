#!/usr/bin/env bash
# start.sh - Start both KeyForge backend and frontend servers

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Kill any existing processes on the ports
echo "Stopping any existing servers..."
kill $(lsof -t -i:8000) 2>/dev/null && echo "  Stopped backend (port 8000)" || true
kill $(lsof -t -i:3000) 2>/dev/null && echo "  Stopped frontend (port 3000)" || true
sleep 1

# Start backend
echo ""
echo "Starting backend on http://localhost:8000 ..."
cd "$SCRIPT_DIR/backend"
source venv/Scripts/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "  Backend PID: $BACKEND_PID"

# Start frontend
echo ""
echo "Starting frontend on http://localhost:3000 ..."
cd "$SCRIPT_DIR/frontend"
python -m http.server 3000 &
FRONTEND_PID=$!
echo "  Frontend PID: $FRONTEND_PID"

# Save PIDs for stop script
echo "$BACKEND_PID" > "$SCRIPT_DIR/.backend.pid"
echo "$FRONTEND_PID" > "$SCRIPT_DIR/.frontend.pid"

echo ""
echo "Both servers running."
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo ""
echo "Run ./stop.sh to stop both servers."

wait
