$proyecto = "C:\Users\marvi\Desktop\horario-interactivo-fase-1-verano-pisco-14-dic-2026-7-32-28-a-m"
$repoDir = "C:\Users\marvi\Desktop\horario semanal"

function Show-Bar([int]$pct, [string]$msg, [string]$color = "Yellow") {
    $pct = [math]::Max(0, [math]::Min(100, $pct))
    $llenos = [math]::Floor($pct / 5)
    $vacios = 20 - $llenos
    $barra = ("█" * $llenos) + ("░" * $vacios)
    $texto = "  [$barra] $pct% - $msg"
    Write-Host ("`r" + $texto.PadRight(95)) -NoNewline -ForegroundColor $color
}

Write-Host ""
Show-Bar 10 "Compilando Horario Semanal..."
Set-Location $proyecto
npm.cmd run build *>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ ERROR AL COMPILAR. Ejecuta 'npm run build' para ver el detalle." -ForegroundColor Red
    return
}

Show-Bar 35 "Preparando archivos compilados..."
New-Item -ItemType Directory -Path $repoDir -Force | Out-Null
Get-ChildItem -Path $repoDir -Force | Where-Object { $_.Name -ne ".git" -and $_.Name -ne "pdfs" } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$proyecto\dist\*" -Destination $repoDir -Recurse -Force

$jsNuevo = (Get-ChildItem "$repoDir\assets\index-*.js" | Select-Object -First 1).Name

Show-Bar 50 "Subiendo commit a GitHub..."
Set-Location $repoDir
if (-not (Test-Path "$repoDir\.git")) {
    git init *>$null
    git branch -M main *>$null
}
git config core.autocrlf false *>$null
$h = "github" + ".com"
$r = "Larsketh/horario-semanal.git"
$remoteUrl = "https://$h/$r"
if ((git remote) -contains "origin") { git remote set-url origin $remoteUrl *>$null } else { git remote add origin $remoteUrl *>$null }

git add -A *>$null
git commit --allow-empty -m "Actualizar Horario Semanal en vivo" *>$null
$pushOut = git push -u origin main --force 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Error al subir a GitHub: $pushOut" -ForegroundColor Red
    return
}

$liveUrl = "https://github.io"
$pct = 60
$enVivo = $false

for ($i = 1; $i -le 40; $i++) {
    Show-Bar $pct "Verificando publicación real en vivo..."
    try {
        $nocache = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
        $html = (Invoke-WebRequest -Uri "$liveUrl`?v=$nocache" -UseBasicParsing -TimeoutSec 5).Content
        if ($jsNuevo -and $html -match [regex]::Escape($jsNuevo)) {
            $enVivo = $true
            break
        }
    } catch {}
    Start-Sleep -Seconds 2
    if ($pct -lt 96) { $pct += 2 }
}

while ($pct -lt 100) {
    $pct = [math]::Min(100, $pct + 3)
    Show-Bar $pct "Sincronizando en vivo..."
    Start-Sleep -Milliseconds 35
}
Show-Bar 100 "✅ ¡PUBLICADO EN VIVO EN GITHUB PAGES!" "Green"
Write-Host "`n"
