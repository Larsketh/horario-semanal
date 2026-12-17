$proyecto = "C:\Users\marvi\Desktop\horario-interactivo-fase-1-verano-pisco-14-dic-2026-7-32-28-a-m"
Set-Location $proyecto
Clear-Host
Write-Host "==========================================================" -ForegroundColor Magenta
Write-Host "   🎮 CONSOLA INTERACTIVA · HORARIO SEMANAL (EN VIVO)" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Magenta
Write-Host "Comandos disponibles:" -ForegroundColor White
Write-Host "  /actualizar  -> Busca todos tus PDFs por nombre, los ordena y sube a la web" -ForegroundColor Green
Write-Host "  /estado      -> Muestra cuantos PDFs tienes cargados de los 419 temas" -ForegroundColor Yellow
Write-Host "  /web         -> Abre tu pagina web en vivo (GitHub Pages)" -ForegroundColor Cyan
Write-Host "  /salir       -> Cierra la consola de Horario Semanal" -ForegroundColor Gray
Write-Host "----------------------------------------------------------`n" -ForegroundColor DarkGray

while ($true) {
    $cmd = Read-Host "Horario Semanal >"
    switch ($cmd.Trim().ToLower()) {
        "/actualizar" {
            & "$proyecto\actualizar.ps1"
        }
        "/estado" {
            $pdfs = Get-ChildItem "$proyecto\public\pdfs\*.pdf" -ErrorAction SilentlyContinue
            Write-Host "📊 Tienes $($pdfs.Count) PDF(s) organizados listos en public\pdfs." -ForegroundColor Cyan
        }
        "/web" {
            Start-Process ("https://" + "larsketh.github.io/horario-semanal/")
            Write-Host "🌐 Abriendo https://github.io ..." -ForegroundColor Green
        }
        "/salir" {
            Set-Location "C:\WINDOWS\system32"; Clear-Host
            break
        }
        "" { }
        default {
            Write-Host "❓ Comando no reconocido. Usa: /actualizar, /estado, /web o /salir" -ForegroundColor Red
        }
    }
    if ($cmd.Trim().ToLower() -eq "/salir") { break }
}


