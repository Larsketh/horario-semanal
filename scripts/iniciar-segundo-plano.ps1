$official = "C:\Users\marvi\Desktop\horario semanal oficial"
$existing = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    $existing | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory $official -WindowStyle Hidden
    Start-Sleep -Seconds 2
    Write-Host "🔄 Servidor reiniciado en segundo plano (usa tu pestaña ya abierta de http://localhost:3000/)" -ForegroundColor Cyan
} else {
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory $official -WindowStyle Hidden
    Start-Sleep -Seconds 2
    Start-Process "http://localhost:3000/"
    Write-Host "🚀 Servidor iniciado en segundo plano y pestaña abierta en http://localhost:3000/" -ForegroundColor Green
}
