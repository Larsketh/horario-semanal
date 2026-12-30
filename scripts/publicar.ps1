$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
npx.cmd tsc --noEmit
if ($LASTEXITCODE -ne 0) { Write-Host "❌ Error de código, publicación cancelada" -ForegroundColor Red; exit 1 }
npm.cmd run build
git add -A
git commit -m "Actualizar horario semanal oficial"
git push origin main
npx.cmd gh-pages -d dist
Write-Host "🚀 ¡Publicado en GitHub Pages!" -ForegroundColor Green
