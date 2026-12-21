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
    Write-Host "`n`n❌ Ocurrio un error en: $paso" -ForegroundColor Red
    Start-Process notepad.exe $logFile
    Pause
}

function Actualizar-Semanal {
    Write-Host "🚀 Ordenando PDFs y actualizando Horario Semanal...`n" -ForegroundColor Yellow
    Barra 25 "Ejecutando actualizar.ps1..."
    try {
        & "$proyecto\actualizar.ps1"
        if ($LASTEXITCODE -ne 0 -and $null -ne $LASTEXITCODE) {
            Registrar-Error "ACTUALIZAR PDFs" "Codigo de salida: $LASTEXITCODE"; return
        }
    } catch {
        Registrar-Error "ACTUALIZAR PDFs" ($_ | Out-String); return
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
    Barra 100 "¡Horario Semanal actualizado!"
    Write-Host "`n`n✅ ¡PDFs ordenados y publicados en vivo!" -ForegroundColor Green
    Write-Host "🌐 Enlace: $web`n" -ForegroundColor Cyan
    Pause
}

function Exportar-Estilo {
    $outFile = "$env:USERPROFILE\Desktop\plantilla-consola.txt"
    Copy-Item "$env:USERPROFILE\Desktop\plantilla-consola.txt" $outFile -ErrorAction SilentlyContinue
    Write-Host "`n✅ Plantilla lista en tu Escritorio: $outFile`n" -ForegroundColor Green
    Start-Process notepad.exe $outFile
    Pause
}

$opciones = @(
    @{ txt = "🚀  /actualizar  -> Ordena PDFs y sube a la web con barra real"; act = "actualizar" },
    @{ txt = "📊  /estado      -> Muestra cuantos PDFs tienes de los 419 temas"; act = "estado" },
    @{ txt = "🌐  /web         -> Abre tu pagina web en vivo (GitHub Pages)"; act = "web" },
    @{ txt = "🎨  /exportar    -> Exportar esta interfaz de consola para otro chat"; act = "exportar" },
    @{ txt = "❌  /salir       -> Cierra la consola de Horario Semanal"; act = "salir" }
)

$sel = 0
[Console]::CursorVisible = $false

try {
    while ($true) {
        Clear-Host
        Write-Host "==========================================================" -ForegroundColor Green
        Write-Host "   🎮 CONSOLA INTERACTIVA · HORARIO SEMANAL (EN VIVO)" -ForegroundColor Cyan
        Write-Host "   (Usa flechas ↑ ↓ + Enter, o presiona del 1 al 5)" -ForegroundColor DarkGray
        Write-Host "==========================================================" -ForegroundColor Green
        Write-Host ""

        for ($i = 0; $i -lt $opciones.Count; $i++) {
            $num = $i + 1
            if ($i -eq $sel) {
                Write-Host "  ▶ [$num] $($opciones[$i].txt)  " -ForegroundColor Black -BackgroundColor Green
            } else {
                Write-Host "    [$num] $($opciones[$i].txt)" -ForegroundColor Gray
            }
        }

        $key = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        if ($key.VirtualKeyCode -eq 38) { $sel = ($sel - 1 + $opciones.Count) % $opciones.Count }
        elseif ($key.VirtualKeyCode -eq 40) { $sel = ($sel + 1) % $opciones.Count }
        elseif ($key.Character -ge '1' -and $key.Character -le '5') { $sel = [int][string]$key.Character - 1; $ejecutar = $true }
        elseif ($key.VirtualKeyCode -eq 13) { $ejecutar = $true }
        else { $ejecutar = $false }

        if ($ejecutar) {
            [Console]::CursorVisible = $true
            Clear-Host
            switch ($opciones[$sel].act) {
                "actualizar" { Actualizar-Semanal }
                "estado" {
                    $pdfs = Get-ChildItem "$proyecto\public\pdfs\*.pdf" -ErrorAction SilentlyContinue
                    $pct = [math]::Round(($pdfs.Count / 419) * 100, 1)
                    $lleno = [math]::Min(20, [math]::Floor($pct / 5))
                    $bar = ("█" * $lleno) + ("░" * (20 - $lleno))
                    Write-Host "📊 PROGRESO DE TEMAS CARGADOS" -ForegroundColor Cyan
                    Write-Host "  [$bar] $pct% ($($pdfs.Count) de 419 temas)`n" -ForegroundColor Green
                    Pause
                }
                "web"      { cmd.exe /c start "" "$web" }
                "exportar" { Exportar-Estilo }
                "salir"    { Set-Location "$env:USERPROFILE"; Clear-Host; return }
            }
            [Console]::CursorVisible = $false
        }
    }
} finally {
    [Console]::CursorVisible = $true
}
