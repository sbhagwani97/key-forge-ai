# start.ps1 - Start both KeyForge backend and frontend servers on Windows

$ScriptDir = $PSScriptRoot

# Stop any existing processes on the ports
Write-Host "Stopping any existing servers..." -ForegroundColor Cyan

# Find and kill processes on port 5001 (Backend)
$BackendProc = Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($BackendProc) {
    Stop-Process -Id $BackendProc -Force -ErrorAction SilentlyContinue
    Write-Host "  Stopped backend (port 5001)"
}

# Find and kill processes on port 4400 (Frontend)
$FrontendProc = Get-NetTCPConnection -LocalPort 4400 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($FrontendProc) {
    Stop-Process -Id $FrontendProc -Force -ErrorAction SilentlyContinue
    Write-Host "  Stopped frontend (port 4400)"
}

Start-Sleep -Seconds 1

# Start backend
Write-Host ""
Write-Host "Starting backend on http://localhost:5001 ..." -ForegroundColor Green
$BackendStartInfo = New-Object System.Diagnostics.ProcessStartInfo
$BackendStartInfo.FileName = "powershell.exe"
$BackendStartInfo.Arguments = "-NoExit -Command `"cd '$ScriptDir\backend'; .\venv\Scripts\Activate.ps1; uvicorn main:app --host 0.0.0.0 --port 5001 --reload`""
$BackendProcess = [System.Diagnostics.Process]::Start($BackendStartInfo)
$BackendPID = $BackendProcess.Id
Write-Host "  Backend PID: $BackendPID"

# Start frontend
Write-Host ""
Write-Host "Starting frontend on http://localhost:4400 ..." -ForegroundColor Green
$FrontendStartInfo = New-Object System.Diagnostics.ProcessStartInfo
$FrontendStartInfo.FileName = "powershell.exe"
$FrontendStartInfo.Arguments = "-NoExit -Command `"cd '$ScriptDir\frontend'; npm run dev -- --port 4400`""
$FrontendProcess = [System.Diagnostics.Process]::Start($FrontendStartInfo)
$FrontendPID = $FrontendProcess.Id
Write-Host "  Frontend PID: $FrontendPID"

# Save PIDs for stop script
$BackendPID | Out-File -FilePath "$ScriptDir\.backend.pid" -Encoding ascii
$FrontendPID | Out-File -FilePath "$ScriptDir\.frontend.pid" -Encoding ascii

Write-Host ""
Write-Host "Both servers running in separate windows." -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:4400"
Write-Host "  Backend:  http://localhost:5001"
Write-Host "  API Docs: http://localhost:5001/docs"
Write-Host ""
Write-Host "Run .\stop.ps1 to stop both servers."
Write-Host "Keep the other windows open or close them if you are done."
