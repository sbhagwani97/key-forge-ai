# reset-db.ps1 - Wipe and recreate the database on Windows

$ScriptDir = $PSScriptRoot

Write-Host "WARNING: This will delete all data in keyforge.db" -ForegroundColor Red
$confirm = Read-Host "Are you sure? (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "Aborted."
    exit 0
}

# Stop backend if running
Write-Host "Stopping backend if running..."
& "$ScriptDir\stop.ps1"

Write-Host ""
Write-Host "Deleting database..." -ForegroundColor Yellow
$DbPath = "$ScriptDir\backend\keyforge.db"
if (Test-Path $DbPath) {
    Remove-Item $DbPath -Force
}

Write-Host "Running migrations..." -ForegroundColor Green
Set-Location "$ScriptDir\backend"

# Ensure venv exists and activate it
if (Test-Path ".\venv\Scripts\Activate.ps1") {
    . .\venv\Scripts\Activate.ps1
    alembic upgrade head
} else {
    Write-Host "ERROR: venv not found. Please create it first." -ForegroundColor Red
}

Write-Host ""
Write-Host "Database reset complete. Run .\start.ps1 to start fresh." -ForegroundColor Cyan
