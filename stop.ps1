# stop.ps1 - Stop both KeyForge backend and frontend servers

$ScriptDir = $PSScriptRoot

function Stop-PidFile {
    param(
        [string]$Name,
        [string]$PidFile,
        [int]$Port
    )

    if (Test-Path $PidFile) {
        $TargetPid = Get-Content $PidFile -Raw
        $TargetPid = $TargetPid.Trim()
        
        if (Get-Process -Id $TargetPid -ErrorAction SilentlyContinue) {
            Stop-Process -Id $TargetPid -Force
            Write-Host "Stopped $Name (PID $TargetPid)" -ForegroundColor Yellow
        } else {
            Write-Host "$Name was not running (stale PID file)" -ForegroundColor Gray
        }
        Remove-Item $PidFile -Force
    } else {
        # Fallback: kill by port
        $Proc = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
        if ($Proc) {
            Stop-Process -Id $Proc -Force
            Write-Host "Stopped $Name (port $Port)" -ForegroundColor Yellow
        } else {
            Write-Host "$Name is not running on port $Port" -ForegroundColor Gray
        }
    }
}

Stop-PidFile "backend"  "$ScriptDir\.backend.pid"  5001
Stop-PidFile "frontend" "$ScriptDir\.frontend.pid" 4400

Write-Host "Done." -ForegroundColor Cyan
