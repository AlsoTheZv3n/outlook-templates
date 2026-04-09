# create-shortcut.ps1
# Erstellt einen Desktop-Shortcut für den Template-Picker (einmalig ausführen)

$ScriptPath  = "$PSScriptRoot\open-template.ps1"
$ShortcutPath = "$env:USERPROFILE\Desktop\Email Vorlagen.lnk"

$WScriptShell = New-Object -ComObject WScript.Shell
$Shortcut     = $WScriptShell.CreateShortcut($ShortcutPath)

$Shortcut.TargetPath       = "powershell.exe"
$Shortcut.Arguments        = "-WindowStyle Hidden -ExecutionPolicy Bypass -File `"$ScriptPath`""
$Shortcut.WorkingDirectory = $PSScriptRoot
$Shortcut.Description      = "Outlook Email Vorlagen öffnen"
$Shortcut.IconLocation     = "C:\Program Files\Microsoft Office\root\Office16\OUTLOOK.EXE,0"
$Shortcut.Save()

Write-Host ""
Write-Host "  ✓ Desktop-Shortcut erstellt: Email Vorlagen.lnk" -ForegroundColor Green
Write-Host "  → Doppelklick auf den Desktop-Shortcut öffnet den Template-Picker" -ForegroundColor DarkGray
Write-Host ""
