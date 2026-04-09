# update.ps1 – Pullt das Repo und reinstalliert alle Templates
Set-Location $PSScriptRoot\..

Write-Host ""
Write-Host "  Git Pull..." -ForegroundColor Cyan
git pull

Write-Host ""
Write-Host "  Templates installieren..." -ForegroundColor Cyan
& "$PSScriptRoot\install.ps1"
