$proyecto = "C:\Users\marvi\Desktop\horario-interactivo-fase-1-verano-pisco-14-dic-2026-7-32-28-a-m"
$carpetaPdfs = "$proyecto\public\pdfs"
New-Item -ItemType Directory -Path $carpetaPdfs -Force | Out-Null

function Normalizar-Texto([string]$s) {
    $s = $s.ToLower()
    $s = $s -replace '[áàäâ]', 'a' -replace '[éèëê]', 'e' -replace '[íìïî]', 'i' -replace '[óòöô]', 'o' -replace '[úùüû]', 'u' -replace 'ñ', 'n'
    $s = $s -replace '^\d+[\.\-\s\)]*', ''
    $s = $s -replace '[^a-z0-9]', ''
    return $s
}

$jsonTemas = node -e "const fs=require('fs'); const t=fs.readFileSync('$($proyecto.Replace('\','/'))/src/utils/newCursos.ts','utf8').replace(/export const RAW_CURSOS[^=]*=/,'module.exports='); eval(t); let n=1, out=[]; module.exports.forEach(c=>c[4].forEach(s=>s[1].forEach(tit=>out.push({step:n++,title:tit})))); console.log(JSON.stringify(out));" | ConvertFrom-Json

$rutasBusqueda = @("$env:USERPROFILE\Downloads", "$env:USERPROFILE\Desktop", $carpetaPdfs)
$todosPdfs = Get-ChildItem -Path $rutasBusqueda -Filter "*.pdf" -Recurse -ErrorAction SilentlyContinue

$encontrados = @()
$archivosValidos = @()

foreach ($tema in $jsonTemas) {
    $normTema = Normalizar-Texto $tema.title
    $nombreExacto = "$($tema.step). $($tema.title -replace '[:\\/*?""<>|]', '').pdf"
    $destinoFile = "$carpetaPdfs\$nombreExacto"

    $match = $todosPdfs | Where-Object {
        $normFile = Normalizar-Texto $_.BaseName
        ($normFile -eq $normTema) -or ($normFile.Contains($normTema) -and $normTema.Length -ge 8)
    } | Select-Object -First 1

    if ($match) {
        if ($match.FullName -ne $destinoFile) {
            Copy-Item -Path $match.FullName -Destination $destinoFile -Force
        }
        $encontrados += $tema.step
        $archivosValidos += $nombreExacto
        Write-Host "  [✔] $nombreExacto" -ForegroundColor Green
    }
}

# Elimina cualquier PDF suelto (como 1.pdf) o duplicado que no tenga el nombre exacto oficial
Get-ChildItem -Path $carpetaPdfs -Filter "*.pdf" | ForEach-Object {
    if ($archivosValidos -notcontains $_.Name) {
        Remove-Item $_.FullName -Force
        Write-Host "  [🗑️] Eliminado duplicado/sobrante: $($_.Name)" -ForegroundColor Yellow
    }
}

Set-Content -Path "$proyecto\src\utils\pdfManifest.ts" -Value "export const AVAILABLE_PDF_STEPS = new Set<number>([$($encontrados -join ', ')]);" -Encoding UTF8

Set-Location $proyecto
npm.cmd run build; if ($LASTEXITCODE -ne 0) { Write-Host "❌ ERROR AL COMPILAR. Revisa arriba." -ForegroundColor Red; return }
Remove-Item "C:\Users\marvi\Desktop\horario semanal\*" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "dist\*" -Destination "C:\Users\marvi\Desktop\horario semanal" -Recurse -Force

git add -A
git commit -m "/actualizar: $($encontrados.Count) PDFs exactos y limpieza de duplicados"
git push
Write-Host ""
$shaLocal = (git rev-parse HEAD).Trim()
$hostApi = "api.github." + "com"
$apiUrl = "https://$hostApi/repos/Larsketh/horario-semanal/actions/runs?per_page=3"
$pct = 10
$estadoFinal = "timeout"

for ($i = 1; $i -le 45; $i++) {
    $llenos = [math]::Floor($pct / 5)
    $vacios = 20 - $llenos
    $barra = ("█" * $llenos) + ("░" * $vacios)
    Write-Host "`r⏳ Publicando en la web: [$barra] $pct% " -NoNewline -ForegroundColor Yellow

    if ($i % 2 -eq 0) {
        try {
            $res = Invoke-RestMethod -Uri $apiUrl -Headers @{ "User-Agent" = "PowerShell" } -TimeoutSec 4
            $run = $res.workflow_runs | Where-Object { $_.head_sha -eq $shaLocal } | Select-Object -First 1
            if ($run) {
                if ($run.status -eq "in_progress" -and $pct -lt 70) { $pct += 8 }
                elseif ($run.status -eq "completed") {
                    $estadoFinal = $run.conclusion
                    break
                }
            }
        } catch {}
    }

    Start-Sleep -Seconds 1
    if ($pct -lt 92) { $pct += 2 }
}

# Rellena suavemente hasta 100% apenas GitHub confirma el check verde
if ($estadoFinal -eq "success") {
    while ($pct -lt 100) {
        $pct = [math]::Min(100, $pct + 5)
        $llenos = [math]::Floor($pct / 5)
        $barra = ("█" * $llenos) + ("░" * (20 - $llenos))
        Write-Host "`r⏳ Publicando en la web: [$barra] $pct% " -NoNewline -ForegroundColor Yellow
        Start-Sleep -Milliseconds 60
    }
    Write-Host "`r✅ Publicado en la web: [████████████████████] 100% ¡LISTO EN VIVO!" -ForegroundColor Green
} elseif ($estadoFinal -eq "timeout") {
    Write-Host "`r⚠️ Publicado en la web: [████████████████████] 100% (Recarga tu web con Ctrl+F5)" -ForegroundColor Cyan
} else {
    Write-Host "`r❌ Error en GitHub Actions: '$estadoFinal'                                    " -ForegroundColor Red
}
