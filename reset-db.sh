#!/usr/bin/env bash
# reset-db.sh - Wipe and recreate the database (all data will be lost)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "WARNING: This will delete all data in keyforge.db"
read -p "Are you sure? (y/N): " confirm
[[ "$confirm" != "y" && "$confirm" != "Y" ]] && echo "Aborted." && exit 0

# Stop backend if running
bash "$SCRIPT_DIR/stop.sh" 2>/dev/null

echo ""
echo "Deleting database..."
rm -f "$SCRIPT_DIR/backend/keyforge.db"

echo "Running migrations..."
cd "$SCRIPT_DIR/backend"
source venv/Scripts/activate
alembic upgrade head

echo ""
echo "Database reset complete. Run ./start.sh to start fresh."
