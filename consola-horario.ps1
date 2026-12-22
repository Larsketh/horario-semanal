$proyecto = "C:\Users\marvi\Desktop\horario-interactivo-fase-1-verano-pisco-14-dic-2026-7-32-28-a-m"
$u = "Larsketh"; $r = "horario-semanal"
$web = "https://" + $u + ".github.io/" + $r + "/"
$logFile = "$proyecto\error.log"
Set-Location $proyecto

function Barra($pct, $msg) {
    $lleno = [math]::Floor($pct / 5)
    $bar = ("█" * $lleno) + ("░" * (20 - $lleno))
    Write-Host "`r  [$bar] $pct% - $msg          " -NoNewline -ForegroundColor Cyan
}

function Registrar-Error($paso, $detalle) {
    $fecha = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Set-Content -Path $logFile -Value "[$fecha] ERROR EN $paso`:`n$detalle`n----------------------------------------`n" -Encoding UTF8
    Write-Host "`n`nERROR EN: $paso" -ForegroundColor Red
    Start-Process notepad.exe $logFile
    Pause
}

function Actualizar-Semanal {
    Write-Host "Ordenando PDFs y actualizando Horario Semanal...`n" -ForegroundColor Yellow
    Barra 25 "Ejecutando actualizar.ps1..."
    try {
        & "$proyecto\actualizar.ps1"
        if ($LASTEXITCODE -ne 0 -and $null -ne $LASTEXITCODE) {
            Registrar-Error "ACTUALIZAR PDFs" "Codigo de salida: $LASTEXITCODE"; return
        }
    } catch {
        Registrar-Error "ACTUALIZAR PDFs" ($_.Exception.Message); return
    }

    Barra 65 "Verificando despliegue en GitHub Pages..."
    for ($i = 1; $i -le 20; $i++) {
        Start-Sleep -Seconds 2
        Barra ([math]::Min(95, 65 + $i)) "Comprobando servidor GitHub Pages ($($i*2)s)..."
        try {
            $api = "https://" + "https://github.com" + $u + "/" + $r + "/pages/builds"
            $builds = Invoke-RestMethod -Uri $api -Headers @{ "User-Agent" = "PowerShell" } -ErrorAction Stop
            if ($builds[0].status -eq "built") { break }
        } catch {}
    }
    Barra 100 "Horario Semanal actualizado"
    Write-Host "`n`nPDFs ordenados y publicados en vivo." -ForegroundColor Green
    Write-Host "Enlace: $web`n" -ForegroundColor Cyan
    Pause
}

$opciones = @(
    @{ txt = "/actualizar  -> Ordena PDFs y sube a la web con barra real"; act = "actualizar" },
    @{ txt = "/estado      -> Muestra cuantos PDFs tienes de los 419 temas"; act = "estado" },
    @{ txt = "/web         -> Abre tu pagina web en vivo (GitHub Pages)"; act = "web" },
    @{ txt = "/salir       -> Cierra la consola de Horario Semanal"; act = "salir" }
)

$sel = 0; [Console]::CursorVisible = $false
try {
    while ($true) {
        Clear-Host
        Write-Host "==========================================================" -ForegroundColor Green
        Write-Host "   CONSOLA INTERACTIVA · HORARIO SEMANAL (EN VIVO)" -ForegroundColor Cyan
        Write-Host "   (Flechas ↑ ↓ + Enter | Teclas 1-4 | ESC para salir)" -ForegroundColor DarkGray
        Write-Host "==========================================================" -ForegroundColor Green
        Write-Host ""
        for ($i = 0; $i -lt $opciones.Count; $i++) {
            $num = $i + 1
            if ($i -eq $sel) { Write-Host "  > [$num] $($opciones[$i].txt)  " -ForegroundColor Black -BackgroundColor Green }
            else { Write-Host "    [$num] $($opciones[$i].txt)" -ForegroundColor Gray }
        }
        while ([Console]::KeyAvailable) { [void][Console]::ReadKey($true) }
        $key = [Console]::ReadKey($true); $ejecutar = $false
        if ($key.Key -eq 'UpArrow') { $sel = ($sel - 1 + $opciones.Count) % $opciones.Count }
        elseif ($key.Key -eq 'DownArrow') { $sel = ($sel + 1) % $opciones.Count }
        elseif ($key.KeyChar -ge '1' -and $key.KeyChar -le '4') { $sel = [int][string]$key.KeyChar - 1; $ejecutar = $true }
        elseif ($key.Key -eq 'Enter') { $ejecutar = $true }
        elseif ($key.Key -eq 'Escape') { $sel = $opciones.Count - 1; $ejecutar = $true }
        if ($ejecutar) {
            [Console]::CursorVisible = $true; Clear-Host
            switch ($opciones[$sel].act) {
                "actualizar" { Actualizar-Semanal }
                "estado" {
                    $pdfs = Get-ChildItem "$proyecto\public\pdfs\*.pdf" -ErrorAction SilentlyContinue
                    $pct = [math]::Round(($pdfs.Count / 419) * 100, 1)
                    $lleno = [math]::Min(20, [math]::Floor($pct / 5))
                    $bar = ("█" * $lleno) + ("░" * (20 - $lleno))
                    Write-Host "PROGRESO DE TEMAS CARGADOS" -ForegroundColor Cyan
                    Write-Host "  [$bar] $pct% ($($pdfs.Count) de 419 temas)`n" -ForegroundColor Green
                    Pause
                }
                "web"   { cmd.exe /c start "" "$web" }
                "salir" { Set-Location "$env:USERPROFILE"; Clear-Host; return }
            }
            [Console]::CursorVisible = $false
        }
    }
} finally { [Console]::CursorVisible = $true }
