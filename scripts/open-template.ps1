# open-template.ps1
# Zeigt eine GUI zum Auswählen und Öffnen von Outlook-Templates (.oft)
# Doppelklick oder Enter → öffnet das Template direkt als neue E-Mail

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# ─── Config ────────────────────────────────────────────────────────────────
$Title = "Outlook Template Manager"

function Find-TemplatesDir {
    $candidates = @(
        # 1. Relativ zum Script (Repo-Struktur)
        "$PSScriptRoot\..\templates",
        # 2. Neben dem Script
        "$PSScriptRoot\templates",
        # 3. Outlook-nativer Template-Ordner (nach install.ps1)
        "$env:APPDATA\Microsoft\Templates",
        # 4. Desktop
        "$env:USERPROFILE\Desktop\templates",
        # 5. Dokumente
        "$env:USERPROFILE\Documents\templates",
        # 6. OneDrive persönlich
        "$env:OneDrive\templates",
        # 7. OneDrive Business / SharePoint Sync
        "$env:OneDriveCommercial\templates"
    )

    foreach ($path in $candidates) {
        try {
            $resolved = [System.IO.Path]::GetFullPath($path)
            if (Test-Path $resolved) {
                $oftCount = (Get-ChildItem -Path $resolved -Recurse -Filter "*.oft" -ErrorAction SilentlyContinue).Count
                if ($oftCount -gt 0) {
                    Write-Host "  ✓ Templates gefunden in: $resolved ($oftCount Dateien)" -ForegroundColor DarkGray
                    return $resolved
                }
            }
        } catch { continue }
    }

    # Nichts gefunden → User manuell auswählen lassen
    $browser = New-Object System.Windows.Forms.FolderBrowserDialog
    $browser.Description = "Templates-Ordner nicht gefunden. Bitte manuell auswählen:"
    $browser.RootFolder  = "MyComputer"
    if ($browser.ShowDialog() -eq "OK") { return $browser.SelectedPath }

    return $null
}

$TemplatesDir = Find-TemplatesDir

if (-not $TemplatesDir) {
    [System.Windows.Forms.MessageBox]::Show(
        "Kein Templates-Ordner gefunden. Script wird beendet.",
        $Title, "OK", "Error"
    ) | Out-Null
    exit
}
# ───────────────────────────────────────────────────────────────────────────

# Templates rekursiv laden
function Get-Templates {
    if (-not (Test-Path $TemplatesDir)) {
        [System.Windows.Forms.MessageBox]::Show(
            "Templates-Ordner nicht gefunden:`n$TemplatesDir",
            $Title, "OK", "Error"
        ) | Out-Null
        exit
    }

    Get-ChildItem -Path $TemplatesDir -Recurse -Filter "*.oft" |
        Sort-Object -Property BaseName |
        ForEach-Object {
            [PSCustomObject]@{
                Name     = $_.BaseName
                Category = $_.Directory.Name
                FullPath = $_.FullName
            }
        }
}

function Open-Template($path) {
    try {
        $outlook = New-Object -ComObject Outlook.Application
        $mail    = $outlook.CreateItemFromTemplate($path)
        $mail.Display()
    } catch {
        [System.Windows.Forms.MessageBox]::Show(
            "Outlook konnte nicht geöffnet werden:`n$_",
            $Title, "OK", "Error"
        ) | Out-Null
    }
}

# ─── GUI aufbauen ───────────────────────────────────────────────────────────
$form                  = New-Object System.Windows.Forms.Form
$form.Text             = $Title
$form.Size             = New-Object System.Drawing.Size(520, 480)
$form.StartPosition    = "CenterScreen"
$form.BackColor        = [System.Drawing.Color]::FromArgb(18, 20, 30)
$form.ForeColor        = [System.Drawing.Color]::FromArgb(240, 240, 245)
$form.Font             = New-Object System.Drawing.Font("Segoe UI", 10)
$form.FormBorderStyle  = "FixedDialog"
$form.MaximizeBox      = $false

# Header Label
$header             = New-Object System.Windows.Forms.Label
$header.Text        = "E-Mail Vorlage wählen"
$header.Location    = New-Object System.Drawing.Point(16, 16)
$header.Size        = New-Object System.Drawing.Size(480, 28)
$header.Font        = New-Object System.Drawing.Font("Segoe UI Semibold", 13)
$header.ForeColor   = [System.Drawing.Color]::FromArgb(245, 158, 11)
$form.Controls.Add($header)

# Suchfeld
$searchBox              = New-Object System.Windows.Forms.TextBox
$searchBox.Location     = New-Object System.Drawing.Point(16, 54)
$searchBox.Size         = New-Object System.Drawing.Size(476, 28)
$searchBox.BackColor    = [System.Drawing.Color]::FromArgb(30, 33, 48)
$searchBox.ForeColor    = [System.Drawing.Color]::FromArgb(240, 240, 245)
$searchBox.BorderStyle  = "FixedSingle"
$searchBox.Font         = New-Object System.Drawing.Font("Segoe UI", 10)
$searchBox.PlaceholderText = "Suchen…"
$form.Controls.Add($searchBox)

# Listbox
$listBox                = New-Object System.Windows.Forms.ListBox
$listBox.Location       = New-Object System.Drawing.Point(16, 90)
$listBox.Size           = New-Object System.Drawing.Size(476, 300)
$listBox.BackColor      = [System.Drawing.Color]::FromArgb(22, 25, 37)
$listBox.ForeColor      = [System.Drawing.Color]::FromArgb(220, 220, 230)
$listBox.BorderStyle    = "FixedSingle"
$listBox.Font           = New-Object System.Drawing.Font("Segoe UI", 10)
$listBox.ItemHeight     = 26
$form.Controls.Add($listBox)

# Status Label
$statusLabel            = New-Object System.Windows.Forms.Label
$statusLabel.Location   = New-Object System.Drawing.Point(16, 400)
$statusLabel.Size       = New-Object System.Drawing.Size(340, 20)
$statusLabel.ForeColor  = [System.Drawing.Color]::FromArgb(100, 110, 140)
$statusLabel.Font       = New-Object System.Drawing.Font("Segoe UI", 8)
$form.Controls.Add($statusLabel)

# Öffnen Button
$btnOpen                = New-Object System.Windows.Forms.Button
$btnOpen.Text           = "Öffnen in Outlook"
$btnOpen.Location       = New-Object System.Drawing.Point(356, 394)
$btnOpen.Size           = New-Object System.Drawing.Size(136, 34)
$btnOpen.BackColor      = [System.Drawing.Color]::FromArgb(245, 158, 11)
$btnOpen.ForeColor      = [System.Drawing.Color]::FromArgb(15, 15, 20)
$btnOpen.FlatStyle      = "Flat"
$btnOpen.FlatAppearance.BorderSize = 0
$btnOpen.Font           = New-Object System.Drawing.Font("Segoe UI Semibold", 9)
$btnOpen.Cursor         = "Hand"
$form.Controls.Add($btnOpen)

# ─── Daten & Logik ──────────────────────────────────────────────────────────
$allTemplates = Get-Templates
$filtered     = $allTemplates

function Refresh-List($query) {
    $listBox.Items.Clear()
    $script:filtered = if ($query) {
        $allTemplates | Where-Object { $_.Name -like "*$query*" -or $_.Category -like "*$query*" }
    } else { $allTemplates }

    foreach ($t in $script:filtered) {
        $listBox.Items.Add("[$($t.Category)]  $($t.Name)")
    }

    $statusLabel.Text = "$($script:filtered.Count) Vorlage(n) gefunden"

    if ($listBox.Items.Count -gt 0) { $listBox.SelectedIndex = 0 }
}

function Open-Selected {
    if ($listBox.SelectedIndex -lt 0) { return }
    $template = $script:filtered[$listBox.SelectedIndex]
    $form.Hide()
    Open-Template $template.FullPath
    $form.Close()
}

# Events
$searchBox.Add_TextChanged({ Refresh-List $searchBox.Text })
$listBox.Add_DoubleClick({ Open-Selected })
$btnOpen.Add_Click({ Open-Selected })

$form.Add_KeyDown({
    if ($_.KeyCode -eq "Enter")  { Open-Selected }
    if ($_.KeyCode -eq "Escape") { $form.Close() }
})
$form.KeyPreview = $true

# Initial laden
Refresh-List ""

# ─── Starten ────────────────────────────────────────────────────────────────
[System.Windows.Forms.Application]::Run($form)
