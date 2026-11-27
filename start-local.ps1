$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$backend = Join-Path $root 'backend'
$backendEnv = Join-Path $backend '.env'

function Test-TcpPort([string]$HostName, [int]$Port) {
  $client = [System.Net.Sockets.TcpClient]::new()
  try {
    $connect = $client.BeginConnect($HostName, $Port, $null, $null)
    if (-not $connect.AsyncWaitHandle.WaitOne(1200)) { return $false }
    $client.EndConnect($connect)
    return $true
  } catch {
    return $false
  } finally {
    $client.Dispose()
  }
}

if (-not (Test-TcpPort '127.0.0.1' 3306)) {
  throw 'MariaDB não está disponível na porta 3306. Abra o XAMPP Control Panel e clique em Start na linha MySQL; depois execute o script novamente.'
}

if (-not (Test-Path $backendEnv)) {
  Copy-Item (Join-Path $backend '.env.example') $backendEnv
  Write-Host 'backend/.env criado para XAMPP. Se o root do MySQL tiver senha, ajuste DATABASE_URL nesse arquivo.' -ForegroundColor Yellow
}

$xamppMysql = Join-Path $env:SystemDrive 'xampp\mysql\bin\mysql.exe'
if (Test-Path $xamppMysql) {
  & $xamppMysql --host=127.0.0.1 --port=3306 --user=root --execute="CREATE DATABASE IF NOT EXISTS stockcontrol CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
  if ($LASTEXITCODE -ne 0) {
    Write-Warning 'Não consegui criar a base automaticamente. Crie stockcontrol no phpMyAdmin ou importe backend/prisma/create-xampp-database.sql.'
  }
} else {
  Write-Warning 'Crie a base stockcontrol no phpMyAdmin ou importe backend/prisma/create-xampp-database.sql.'
}

Push-Location $backend
try {
  if (-not (Test-Path (Join-Path $backend 'node_modules'))) {
    npm install
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar dependências do backend.' }
  }
  npm run db:generate
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar o Prisma Client.' }
  npm run db:deploy
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao aplicar migrations. Confira se a base stockcontrol existe e DATABASE_URL está correto.' }
} finally {
  Pop-Location
}

$apiPort = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if (-not $apiPort) {
  Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoExit', '-Command', "Set-Location -LiteralPath '$backend'; npm run dev")
}

$frontend = Join-Path $root 'frontend'
if (-not (Test-Path (Join-Path $frontend 'node_modules'))) {
  Push-Location $frontend
  try {
    npm install
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar dependências do frontend.' }
  } finally {
    Pop-Location
  }
}
$webPort = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if (-not $webPort) {
  Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoExit', '-Command', "Set-Location -LiteralPath '$frontend'; npm run dev")
}

Write-Host 'StockControl iniciado. Abra http://localhost:5173/register para criar sua conta.' -ForegroundColor Green
