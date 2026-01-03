# Script para iniciar Hub em background
$ErrorActionPreference = "Stop"

Write-Host "🚀 Iniciando Hub Backend em background..." -ForegroundColor Cyan

# Build
Set-Location "j:\EklesIA_Chat\backend\hub"
Write-Host "🔨 Building..." -ForegroundColor Yellow
npx tsc | Out-Null

# Copy swagger
Copy-Item "src\docs\swaggerConfig.js" "dist\docs\" -Force

# Start em background
$job = Start-Job -ScriptBlock {
    Set-Location "j:\EklesIA_Chat\backend\hub"
    node "dist\server.js"
}

$jobId = $job.Id
Write-Host "✅ Hub iniciado em background (Job ID: $jobId)" -ForegroundColor Green
Write-Host "📊 Para ver logs: Receive-Job $jobId -Keep" -ForegroundColor Cyan
Write-Host "🛑 Para parar: Stop-Job $jobId; Remove-Job $jobId" -ForegroundColor Yellow

# Aguarda servidor iniciar
Start-Sleep -Seconds 3

# Testa
Write-Host "`n🧪 Testando servidor..." -ForegroundColor Cyan
try {
    $response = curl http://localhost:3001/health 2>&1
    Write-Host "✅ Resposta: $response" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Servidor ainda não respondeu, aguarde mais um pouco" -ForegroundColor Yellow
}

Write-Host "`n💡 Servidor rodando em background!" -ForegroundColor Green
Write-Host "   Porta: http://localhost:3001" -ForegroundColor Cyan
Write-Host "   Swagger: http://localhost:3001/api-docs" -ForegroundColor Cyan
