# Karnegi bazasını Azure-dakı the9thway-pg serverində yaradır və Vercel üçün dəyərləri çıxarır.
# İşə salma (layihə qovluğunda):  powershell -ExecutionPolicy Bypass -File scripts\azure-db-setup.ps1
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

function New-Secret([int]$bytes) {
  $b = New-Object byte[] $bytes
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  ([Convert]::ToBase64String($b)) -replace '[+/=]', ''
}

$sec = Read-Host "the9thwayadmin şifrəsi (ekranda görünmür)" -AsSecureString
$env:ADMIN_PW = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
$env:APP_PW = New-Secret 24

try {
  node scripts/azure-db-setup.mjs
  if ($LASTEXITCODE -ne 0) { throw "Baza qurulmadı (yuxarıdakı xətaya baxın)" }
} finally {
  Remove-Item Env:ADMIN_PW
}

$url = "postgresql://karnegi_app:$($env:APP_PW)@the9thway-pg.postgres.database.azure.com:5432/karnegi?sslmode=require"
$code = New-Secret 24
Remove-Item Env:APP_PW

Write-Host ""
Write-Host "Vercel -> Project -> Settings -> Environment Variables (Production) bölməsinə əlavə edin:" -ForegroundColor Cyan
Write-Host "DATABASE_URL=$url"
Write-Host "ADMIN_SETUP_CODE=$code"
Write-Host ""
Write-Host "Bu dəyərləri heç kimə göndərməyin və çata yapışdırmayın." -ForegroundColor Yellow
