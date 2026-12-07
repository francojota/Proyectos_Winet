# =======================================================================
# WINET TELECOM - PROGRAMADOR DE ACTUALIZACION AUTOMATICA (CADA 30 MIN)
# Ejecuta sincronizar_sharepoint.ps1 en segundo plano, registra log y
# abre una ventana de notificacion en Windows si ocurre algun fallo.
# =======================================================================

param(
    [switch]$TestAlert
)

$scriptDir = $PSScriptRoot
$syncScript = Join-Path $scriptDir "sincronizar_sharepoint.ps1"
$statusFile = Join-Path $scriptDir "sync_status.json"
$logFile = Join-Path $scriptDir "sync_auto.log"

function Write-AutoLog {
    param([string]$Message)
    $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $Message"
    try {
        Add-Content -Path $logFile -Value $line -Encoding UTF8
        $lines = Get-Content -Path $logFile -Encoding UTF8 -ErrorAction SilentlyContinue
        if ($lines -and $lines.Count -gt 400) {
            $lines | Select-Object -Last 300 | Set-Content -Path $logFile -Encoding UTF8
        }
    } catch {}
}

function Show-SyncErrorNotificationWindow {
    param(
        [string]$ReasonText,
        [string]$TimestampText,
        [string]$DetailLogText
    )

    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -AssemblyName System.Drawing
    [System.Windows.Forms.Application]::EnableVisualStyles()

    # Evitar apilar multiples ventanas de alerta si el usuario aun no cierra la anterior
    $createdNew = $false
    $mutex = New-Object System.Threading.Mutex($true, "Local\WINET_Liquidaciones_SyncAlertWindow", [ref]$createdNew)
    if (-not $createdNew) {
        Write-AutoLog "ALERTA: Ya existe una ventana de notificacion abierta esperando respuesta del usuario."
        return
    }

    try {
        [System.Media.SystemSounds]::Exclamation.Play()

        $form = New-Object System.Windows.Forms.Form
        $form.Text = "WINET Liquidaciones 2026 - Error de Actualizacion SharePoint"
        $form.Size = New-Object System.Drawing.Size(580, 380)
        $form.StartPosition = "CenterScreen"
        $form.FormBorderStyle = "FixedDialog"
        $form.MaximizeBox = $false
        $form.MinimizeBox = $true
        $form.TopMost = $true
        $form.BackColor = [System.Drawing.Color]::FromArgb(248, 250, 252)

        # Cabecera roja corporativa de alerta
        $headerPanel = New-Object System.Windows.Forms.Panel
        $headerPanel.Dock = "Top"
        $headerPanel.Height = 62
        $headerPanel.BackColor = [System.Drawing.Color]::FromArgb(153, 27, 27)
        $form.Controls.Add($headerPanel)

        $lblTitle = New-Object System.Windows.Forms.Label
        $lblTitle.Text = "No se pudo actualizar la plataforma de Liquidaciones"
        $lblTitle.ForeColor = [System.Drawing.Color]::White
        $lblTitle.Font = New-Object System.Drawing.Font("Segoe UI", 12, [System.Drawing.FontStyle]::Bold)
        $lblTitle.Location = New-Object System.Drawing.Point(16, 10)
        $lblTitle.AutoSize = $true
        $headerPanel.Controls.Add($lblTitle)

        $lblSub = New-Object System.Windows.Forms.Label
        $lblSub.Text = "Actualizacion programada cada 30 min • Intento fallido: $TimestampText"
        $lblSub.ForeColor = [System.Drawing.Color]::FromArgb(254, 202, 202)
        $lblSub.Font = New-Object System.Drawing.Font("Segoe UI", 8.5, [System.Drawing.FontStyle]::Regular)
        $lblSub.Location = New-Object System.Drawing.Point(17, 36)
        $lblSub.AutoSize = $true
        $headerPanel.Controls.Add($lblSub)

        $lblMotivo = New-Object System.Windows.Forms.Label
        $lblMotivo.Text = "Motivo reportado:"
        $lblMotivo.ForeColor = [System.Drawing.Color]::FromArgb(15, 23, 42)
        $lblMotivo.Font = New-Object System.Drawing.Font("Segoe UI", 9.5, [System.Drawing.FontStyle]::Bold)
        $lblMotivo.Location = New-Object System.Drawing.Point(18, 76)
        $lblMotivo.AutoSize = $true
        $form.Controls.Add($lblMotivo)

        $txtReason = New-Object System.Windows.Forms.TextBox
        $txtReason.Multiline = $true
        $txtReason.ReadOnly = $true
        $txtReason.ScrollBars = "Vertical"
        $txtReason.BackColor = [System.Drawing.Color]::White
        $txtReason.ForeColor = [System.Drawing.Color]::FromArgb(127, 29, 29)
        $txtReason.Font = New-Object System.Drawing.Font("Segoe UI", 9.5, [System.Drawing.FontStyle]::Regular)
        $txtReason.Location = New-Object System.Drawing.Point(18, 100)
        $txtReason.Size = New-Object System.Drawing.Size(528, 178)
        $fullMessage = $ReasonText
        if (-not [string]::IsNullOrWhiteSpace($DetailLogText)) {
            $fullMessage += "`r`n`r`n--- Detalle tecnico ---`r`n$DetailLogText"
        }
        $txtReason.Text = $fullMessage
        $form.Controls.Add($txtReason)

        $lblHint = New-Object System.Windows.Forms.Label
        $lblHint.Text = "Verifique su conexion a OneDrive / SharePoint o cierre algun Excel bloqueado y reintente."
        $lblHint.ForeColor = [System.Drawing.Color]::FromArgb(71, 85, 105)
        $lblHint.Font = New-Object System.Drawing.Font("Segoe UI", 8, [System.Drawing.FontStyle]::Italic)
        $lblHint.Location = New-Object System.Drawing.Point(18, 286)
        $lblHint.AutoSize = $true
        $form.Controls.Add($lblHint)

        # Boton Reintentar Ahora
        $btnRetry = New-Object System.Windows.Forms.Button
        $btnRetry.Text = "Reintentar Ahora"
        $btnRetry.BackColor = [System.Drawing.Color]::FromArgb(0, 91, 15)
        $btnRetry.ForeColor = [System.Drawing.Color]::White
        $btnRetry.FlatStyle = "Flat"
        $btnRetry.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
        $btnRetry.Location = New-Object System.Drawing.Point(18, 308)
        $btnRetry.Size = New-Object System.Drawing.Size(145, 30)
        $btnRetry.Add_Click({
            $form.Tag = "RETRY"
            $form.Close()
        })
        $form.Controls.Add($btnRetry)

        # Boton Ver Log
        $btnLog = New-Object System.Windows.Forms.Button
        $btnLog.Text = "Abrir Log"
        $btnLog.BackColor = [System.Drawing.Color]::FromArgb(226, 232, 240)
        $btnLog.ForeColor = [System.Drawing.Color]::FromArgb(15, 23, 42)
        $btnLog.FlatStyle = "Flat"
        $btnLog.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Regular)
        $btnLog.Location = New-Object System.Drawing.Point(172, 308)
        $btnLog.Size = New-Object System.Drawing.Size(105, 30)
        $btnLog.Add_Click({
            if (Test-Path $logFile) {
                Start-Process notepad.exe -ArgumentList "`"$logFile`""
            }
        })
        $form.Controls.Add($btnLog)

        # Boton Cerrar
        $btnClose = New-Object System.Windows.Forms.Button
        $btnClose.Text = "Cerrar"
        $btnClose.BackColor = [System.Drawing.Color]::FromArgb(226, 232, 240)
        $btnClose.ForeColor = [System.Drawing.Color]::FromArgb(15, 23, 42)
        $btnClose.FlatStyle = "Flat"
        $btnClose.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Regular)
        $btnClose.Location = New-Object System.Drawing.Point(441, 308)
        $btnClose.Size = New-Object System.Drawing.Size(105, 30)
        $btnClose.Add_Click({
            $form.Tag = "CLOSE"
            $form.Close()
        })
        $form.Controls.Add($btnClose)

        # Tambien mostrar globo en bandeja del sistema (NotifyIcon)
        $notifyIcon = New-Object System.Windows.Forms.NotifyIcon
        $notifyIcon.Icon = [System.Drawing.SystemIcons]::Error
        $notifyIcon.BalloonTipIcon = [System.Windows.Forms.ToolTipIcon]::Error
        $notifyIcon.BalloonTipTitle = "WINET Liquidaciones - Fallo la actualizacion"
        $shortBalloon = if ($ReasonText.Length -gt 200) { $ReasonText.Substring(0, 197) + "..." } else { $ReasonText }
        $notifyIcon.BalloonTipText = $shortBalloon
        $notifyIcon.Visible = $true
        $notifyIcon.ShowBalloonTip(8000)

        [void]$form.ShowDialog()
        $notifyIcon.Visible = $false
        $notifyIcon.Dispose()
        $action = $form.Tag
        $form.Dispose()

        if ($action -eq "RETRY") {
            $mutex.ReleaseMutex()
            $mutex.Dispose()
            & powershell.exe -WindowStyle Hidden -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath
            return
        }
    } finally {
        if ($mutex) {
            try { $mutex.ReleaseMutex() } catch {}
            $mutex.Dispose()
        }
    }
}

if ($TestAlert) {
    Show-SyncErrorNotificationWindow `
        -ReasonText "PRUEBA DE NOTIFICACION: Si ocurre un fallo (por ejemplo, OneDrive detenido, carpeta SharePoint desconectada o Excel bloqueado), esta ventana aparecera automaticamente reportando el motivo exacto." `
        -TimestampText (Get-Date -Format "dd/MM/yyyy HH:mm:ss") `
        -DetailLogText "Archivo de registro: $logFile"
    exit 0
}

if (-not (Test-Path $syncScript)) {
    $msg = "No se encontro el script principal de sincronizacion: $syncScript"
    Write-AutoLog "ERROR: $msg"
    Show-SyncErrorNotificationWindow -ReasonText $msg -TimestampText (Get-Date -Format "dd/MM/yyyy HH:mm:ss") -DetailLogText ""
    exit 1
}

# Limpiar estado previo para detectar con certeza el resultado de esta ejecucion
if (Test-Path $statusFile) {
    Remove-Item -Path $statusFile -Force -ErrorAction SilentlyContinue
}

$sw = [System.Diagnostics.Stopwatch]::StartNew()
$rawOutput = ""
$exitCode = 1

try {
    $rawOutput = (& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $syncScript 2>&1 | Out-String).Trim()
    $exitCode = $LASTEXITCODE
} catch {
    $rawOutput = $_.Exception.Message
    $exitCode = 1
}
$sw.Stop()
$elapsedSec = [Math]::Round($sw.Elapsed.TotalSeconds, 1)

$statusObj = $null
if (Test-Path $statusFile) {
    try {
        $statusObj = Get-Content -Path $statusFile -Raw -Encoding UTF8 | ConvertFrom-Json
    } catch {}
}

$isOk = ($exitCode -eq 0) -and ($null -ne $statusObj) -and ($statusObj.ok -eq $true)

if ($isOk) {
    Write-AutoLog "OK ($($elapsedSec)s): $($statusObj.message)"
    exit 0
}

# Construir mensaje detallado del motivo del fallo
$nowStr = Get-Date -Format "dd/MM/yyyy HH:mm:ss"
$reasons = [System.Collections.Generic.List[string]]::new()

if ($null -ne $statusObj) {
    if ($statusObj.errors -and $statusObj.errors.Count -gt 0) {
        foreach ($e in $statusObj.errors) {
            if (-not [string]::IsNullOrWhiteSpace($e)) { $reasons.Add("- $e") }
        }
    } elseif (-not [string]::IsNullOrWhiteSpace($statusObj.message)) {
        $reasons.Add("- $($statusObj.message)")
    }
}

if ($reasons.Count -eq 0) {
    if (-not [string]::IsNullOrWhiteSpace($rawOutput)) {
        $reasons.Add("- Error inesperado durante la ejecucion (Codigo $exitCode):`r`n$rawOutput")
    } else {
        $reasons.Add("- El proceso de actualizacion finalizo con codigo de error ($exitCode) sin generar estado de confirmacion.")
    }
}

$reasonStr = $reasons -join "`r`n"
Write-AutoLog "FALLO ($($elapsedSec)s): $($reasonStr -replace '\r?\n', ' | ')"

$detailText = "Duracion: $($elapsedSec)s | Codigo salida: $exitCode`r`nLog completo: $logFile"
Show-SyncErrorNotificationWindow -ReasonText $reasonStr -TimestampText $nowStr -DetailLogText $detailText
exit 1
