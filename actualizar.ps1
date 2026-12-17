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

Write-Host "⏳ Verificando publicacion en GitHub Pages..." -ForegroundColor Yellow
$shaLocal = (git rev-parse HEAD).Trim()
$api = ("https://api.github." + "com/repos/Larsketh/horario-semanal/actions/runs?per_page=3")
$listo = $false
for ($i = 1; $i -le 18; $i++) {
    Start-Sleep -Seconds 5
    try {
        $res = Invoke-RestMethod -Uri $api -Headers @{ "User-Agent" = "PowerShell" }
        $run = $res.workflow_runs | Where-Object { $proyecto = "C:\Users\marvi\Desktop\horario-interactivo-fase-1-verano-pisco-14-dic-2026-7-32-28-a-m"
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

Write-Host "⏳ Verificando publicacion en GitHub Pages..." -ForegroundColor Yellow
Start-Sleep -Seconds 6
$apiUrl = "https://github.com"
for ($i = 1; $i -le 18; $i++) {
    try {
        $res = Invoke-RestMethod -Uri $apiUrl -Headers @{ "User-Agent" = "PowerShell" }
        $run = $res.workflow_runs[0]
        if ($run.status -eq "completed") {
            if ($run.conclusion -eq "success") {
                Write-Host "✅ ¡WEB ACTUALIZADA EXITOSAMENTE! Ya esta en vivo en https://github.io" -ForegroundColor Green
            } else {
                Write-Host "❌ ERROR AL PUBLICAR EN GITHUB: Estado '$($run.conclusion)'. Revisa: $($run.html_url)" -ForegroundColor Red
            }
            break
        }
    } catch {}
    Start-Sleep -Seconds 5
}



.head_sha -eq $shaLocal } | Select-Object -First 1
        if ($run -and $run.status -eq "completed") {
            if ($run.conclusion -eq "success") {
                Write-Host "✅ ¡WEB ACTUALIZADA EXITOSAMENTE! Ya esta en vivo." -ForegroundColor Green
            } else {
                Write-Host "❌ ERROR AL PUBLICAR EN GITHUB: Estado '$($run.conclusion)'." -ForegroundColor Red
            }
            $listo = $true
            break
        }
    } catch {}
}
if (-not $listo) { Write-Host "⚠️ Tiempo de espera agotado, revisa tu web en unos segundos." -ForegroundColor Yellow }

