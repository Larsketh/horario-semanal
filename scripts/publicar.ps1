$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

# 1. Validar Escudo 26/26 antes de publicar
& (Join-Path $PSScriptRoot "verificar.ps1")
if ($LASTEXITCODE -ne 0) { throw "Verificación fallida: publicación cancelada." }

# 2. Compilar versión de producción
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Error al compilar npm run build." }

# 3. Guardar respaldo local en Git sin error de rama remota
git add -A
$hasChanges = git status --porcelain
if ($hasChanges) {
    $stamp = (Get-Date).ToString("yyyy-MM-dd HH:mm")
    git commit -m "Actualizar horario semanal oficial ($stamp)" | Out-Null
}

# 4. Publicar directamente en GitHub Pages
npx.cmd --yes gh-pages -d dist
if ($LASTEXITCODE -ne 0) { throw "Error al desplegar en GitHub Pages." }

Write-Host "`n🚀 ¡Publicado limpiamente en GitHub Pages!" -ForegroundColor Green
