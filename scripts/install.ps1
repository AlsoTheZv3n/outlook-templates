# install.ps1 – Kopiert alle .oft Templates in den Outlook-Vorlagen-Ordner
param(
  [string]$TemplatesDir = "$PSScriptRoot\..\templates",
  [string]$OutlookTemplateDir = "$env:APPDATA\Microsoft\Templates"
)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host ""
Write-Host "  Outlook Template Installer" -ForegroundColor Yellow
Write-Host "  ─────────────────────────" -ForegroundColor DarkGray
Write-Host ""

if (-not (Test-Path $OutlookTemplateDir)) {
  New-Item -ItemType Directory -Path $OutlookTemplateDir | Out-Null
  Write-Host "  ✓ Ordner erstellt: $OutlookTemplateDir" -ForegroundColor Green
}

$files = Get-ChildItem -Path $TemplatesDir -Recurse -Filter "*.oft" -ErrorAction SilentlyContinue

if ($files.Count -eq 0) {
  Write-Host "  ⚠  Keine .oft Dateien gefunden in: $TemplatesDir" -ForegroundColor DarkYellow
  Write-Host ""
  Write-Host "  Tipp: Templates zuerst im Web-Frontend erstellen und dann exportieren." -ForegroundColor DarkGray
  exit 0
}

foreach ($file in $files) {
  Copy-Item $file.FullName -Destination $OutlookTemplateDir -Force
  Write-Host "  ✓ $($file.Name)" -ForegroundColor Green
}

Write-Host ""
Write-Host "  $($files.Count) Template(s) installiert." -ForegroundColor Cyan
Write-Host ""
Write-Host "  In Outlook öffnen:" -ForegroundColor DarkGray
Write-Host "  Neue E-Mail → Weitere Elemente → Formular auswählen → Benutzervorlagen" -ForegroundColor DarkGray
Write-Host ""
