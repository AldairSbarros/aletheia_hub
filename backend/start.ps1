# Script de build e start do Hub
$ErrorActionPreference = "Stop"

Write-Host "🔨 Building TypeScript..." -ForegroundColor Cyan
Set-Location "j:\EklesIA_Chat\backend\hub"
npx tsc

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build falhou!" -ForegroundColor Red
    exit 1
}

Write-Host "📋 Copiando swagger..." -ForegroundColor Cyan
Copy-Item "j:\EklesIA_Chat\backend\hub\src\docs\swaggerConfig.js" "j:\EklesIA_Chat\backend\hub\dist\docs\" -Force

Write-Host "🚀 Iniciando servidor..." -ForegroundColor Green
Set-Location "j:\EklesIA_Chat\backend\hub"
node "j:\EklesIA_Chat\backend\hub\dist\server.js"
