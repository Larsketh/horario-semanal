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
foreach ($tema in $jsonTemas) {
    $normTema = Normalizar-Texto $tema.title
    $match = $todosPdfs | Where-Object {
        $normFile = Normalizar-Texto $_.BaseName
        ($normFile -eq $normTema) -or ($normFile.Contains($normTema) -and $normTema.Length -ge 8)
    } | Select-Object -First 1

    if ($match) {
        $destinoFile = "$carpetaPdfs\$($tema.step).pdf"
        if ($match.FullName -ne $destinoFile) { Copy-Item -Path $match.FullName -Destination $destinoFile -Force }
        $encontrados += $tema.step
        Write-Host "  [✔] #$($tema.step) -> $($tema.title)" -ForegroundColor Green
    }
}

Set-Content -Path "$proyecto\src\utils\pdfManifest.ts" -Value "export const AVAILABLE_PDF_STEPS = new Set<number>([$($encontrados -join ', ')]);" -Encoding UTF8

Set-Location $proyecto
npm.cmd run build
Copy-Item "dist\*" -Destination "C:\Users\marvi\Desktop\horario semanal" -Recurse -Force
git add .
git commit -m "/actualizar: $($encontrados.Count) fichas PDF organizadas y publicadas"
git push
Write-Host "`n🚀 ¡/actualizar COMPLETADO! $($encontrados.Count) PDFs ordenados y publicados en GitHub Pages." -ForegroundColor Cyan


Write-Host "⏳ Verificando despliegue en GitHub Pages..." -ForegroundColor Yellow
Start-Sleep -Seconds 6
$apiUrl = ("https://github.com" + "Larsketh/horario-semanal/actions/runs?per_page=1")
for ($i = 1; $i -le 18; $i++) {
    try {
        $res = Invoke-RestMethod -Uri $apiUrl -Headers @{ "User-Agent" = "PowerShell" }
        $run = $res.workflow_runs[0]
        if ($run.status -eq "completed") {
            if ($run.conclusion -eq "success") {
                Write-Host "✅ ¡WEB ACTUALIZADA EXITOSAMENTE! Ya esta en vivo en https://github.io" -ForegroundColor Green
            } else {
                Write-Host "❌ ERROR AL PUBLICAR EN GITHUB: Estado '$($run.conclusion)'. Revisa el detalle en: $($run.html_url)" -ForegroundColor Red
            }
            break
        }
    } catch {}
    Start-Sleep -Seconds 5
}


Write-Host "⏳ Verificando despliegue en GitHub Pages..." -ForegroundColor Yellow
Start-Sleep -Seconds 6
$apiUrl = ("https://github.com" + "Larsketh/horario-semanal/actions/runs?per_page=1")
for ($i = 1; $i -le 18; $i++) {
    try {
        $res = Invoke-RestMethod -Uri $apiUrl -Headers @{ "User-Agent" = "PowerShell" }
        $run = $res.workflow_runs[0]
        if ($run.status -eq "completed") {
            if ($run.conclusion -eq "success") {
                Write-Host "✅ ¡WEB ACTUALIZADA EXITOSAMENTE! Ya esta en vivo en https://github.io" -ForegroundColor Green
            } else {
                Write-Host "❌ ERROR AL PUBLICAR EN GITHUB: Estado '$($run.conclusion)'. Revisa el detalle en: $($run.html_url)" -ForegroundColor Red
            }
            break
        }
    } catch {}
    Start-Sleep -Seconds 5
}


