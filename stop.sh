#!/usr/bin/env bash
# stop.sh - Stop both KeyForge backend and frontend servers

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

stop_pid_file() {
    local name=$1
    local pidfile=$2
    local port=$3

    if [ -f "$pidfile" ]; then
        PID=$(cat "$pidfile")
        if kill -0 "$PID" 2>/dev/null; then
            kill "$PID" && echo "Stopped $name (PID $PID)"
        else
            echo "$name was not running (stale PID file)"
        fi
        rm -f "$pidfile"
    else
        # Fallback: kill by port
        PIDS=$(lsof -t -i:$port 2>/dev/null)
        if [ -n "$PIDS" ]; then
            kill $PIDS && echo "Stopped $name (port $port)"
        else
            echo "$name is not running on port $port"
        fi
    fi
}

stop_pid_file "backend"  "$SCRIPT_DIR/.backend.pid"  8000
stop_pid_file "frontend" "$SCRIPT_DIR/.frontend.pid" 3000

echo "Done."
