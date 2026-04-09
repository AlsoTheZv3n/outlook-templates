#Requires -Version 5.1
# generate-oft.ps1 — erzeugt eine echte .oft via Outlook COM-Automation
# Wird vom Backend aufgerufen.
param(
  [Parameter(Mandatory = $true)] [string]$Subject,
  [Parameter(Mandatory = $true)] [string]$BodyFile,   # Body als Datei (UTF-8) — vermeidet Quoting-Probleme
  [Parameter(Mandatory = $true)] [string]$OutPath,
  [switch]$Html
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

try {
  $body = [System.IO.File]::ReadAllText($BodyFile, [System.Text.Encoding]::UTF8)

  $ol = New-Object -ComObject Outlook.Application
  $mail = $ol.CreateItem(0)   # 0 = olMailItem
  $mail.Subject = $Subject

  if ($Html) {
    $mail.HTMLBody = $body
  } else {
    # Outlook erwartet CRLF in .Body
    $mail.Body = $body -replace "`r?`n", "`r`n"
  }

  # Zielordner sicherstellen
  $dir = Split-Path -Parent $OutPath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }

  $mail.SaveAs($OutPath, 2)   # 2 = olTemplate (.oft)
  $mail.Close(1)              # 1 = olDiscard

  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($mail) | Out-Null
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ol)   | Out-Null
  [GC]::Collect(); [GC]::WaitForPendingFinalizers()

  Write-Output "OK $OutPath"
  exit 0
}
catch {
  Write-Error $_.Exception.Message
  exit 1
}
