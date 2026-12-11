# =======================================================================
# WINET TELECOM - SERVICIO LOCAL DE SINCRONIZACION CONSTANTE SHAREPOINT (PUERTO 8765)
# 1. Vigila cada 15 segundos los 13 libros Excel sincronizados por OneDrive/SharePoint.
# 2. Cuando detecta cualquier modificacion (o cada 5 min), ejecuta sincronizar_sharepoint.ps1
#    automaticamente para mantener real_data.js siempre actualizado al instante.
# 3. Expone /status (rapido) y /sync (en demanda) para el auto-refresco del navegador.
# =======================================================================

$port = 8765
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
    Write-Host "Servicio de Sincronizacion Constante WINET activo en http://localhost:$port/" -ForegroundColor Green
} catch {
    Write-Host "El servicio ya se encuentra activo en el puerto $port." -ForegroundColor Yellow
    exit
}

$syncScript = Join-Path $PSScriptRoot "sincronizar_sharepoint.ps1"
$realDataPath = Join-Path $PSScriptRoot "real_data.js"

$watchPaths = @(
    'C:\Users\fjota\winet\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA',
    'C:\Users\fjota\winet\Contruccion y Planificacion de Proyectos Verticales - Documentos\LIQUIDACION VERTICAL\LIQUIDACIONES 2026\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA',
    'C:\Users\fjota\OneDrive - winet\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA',
    'C:\Users\fjota\OneDrive - WI-NET TELECOM\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA',
    'C:\Users\fjota\WI-NET TELECOM\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'
)

function Get-SharePointSignature {
    $items = [System.Collections.Generic.List[string]]::new()
    foreach ($p in $watchPaths) {
        if (Test-Path $p) {
            $files = Get-ChildItem -Path $p -Recurse -Filter "*.xlsx" -ErrorAction SilentlyContinue | Where-Object { -not $_.Name.StartsWith('~$') }
            foreach ($f in $files) {
                $items.Add("$($f.FullName)|$($f.LastWriteTimeUtc.Ticks)|$($f.Length)")
            }
        }
    }
    $items.Sort()
    return ($items -join "`n")
}

function Get-RealDataMeta {
    $result = @{
        exists = (Test-Path $realDataPath)
        lastWriteIso = ""
        lastWriteDisplay = ""
    }
    if (Test-Path $realDataPath) {
        $fi = Get-Item $realDataPath
        $result.lastWriteIso = $fi.LastWriteTime.ToString("yyyy-MM-ddTHH:mm:ss")
        $result.lastWriteDisplay = $fi.LastWriteTime.ToString("dd/MM/yyyy HH:mm:ss")
    }
    return $result
}

$script:lastSignature = Get-SharePointSignature
$script:lastSyncTime = Get-Date
$script:lastWatchCheck = Get-Date
$script:syncInProgress = $false

function Invoke-SharePointSync($reason) {
    if ($script:syncInProgress) { return "Sincronizacion ya en curso" }
    $script:syncInProgress = $true
    try {
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Sincronizando SharePoint ($reason)..." -ForegroundColor Cyan
        $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $syncScript 2>&1 | Out-String
        $script:lastSignature = Get-SharePointSignature
        $script:lastSyncTime = Get-Date
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Sincronizacion completada ($reason)." -ForegroundColor Green
        return $output
    } finally {
        $script:syncInProgress = $false
    }
}

$pendingContext = $listener.BeginGetContext($null, $null)

while ($listener.IsListening) {
    try {
        # Esperar hasta 1.5s por peticiones HTTP sin bloquear la vigilancia automatica
        if ($pendingContext.AsyncWaitHandle.WaitOne(1500)) {
            $context = $listener.EndGetContext($pendingContext)
            $pendingContext = $listener.BeginGetContext($null, $null)

            $req = $context.Request
            $res = $context.Response

            $res.Headers.Add("Access-Control-Allow-Origin", "*")
            $res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            $res.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
            $res.Headers.Add("Cache-Control", "no-store, no-cache, must-revalidate")

            if ($req.HttpMethod -eq "OPTIONS") {
                $res.StatusCode = 200
                $res.Close()
                continue
            }

            if ($req.Url.AbsolutePath -eq "/sync" -or $req.Url.AbsolutePath -eq "/sync-sharepoint") {
                $output = Invoke-SharePointSync "solicitud navegador"
                $meta = Get-RealDataMeta
                $payload = @{
                    ok = $true
                    timestamp = $meta.lastWriteDisplay
                    isoTimestamp = $meta.lastWriteIso
                    message = "Sincronizacion con SharePoint completada"
                    log = $output
                } | ConvertTo-Json -Compress

                $buffer = [System.Text.Encoding]::UTF8.GetBytes($payload)
                $res.ContentType = "application/json; charset=utf-8"
                $res.ContentLength64 = $buffer.Length
                $res.StatusCode = 200
                $res.OutputStream.Write($buffer, 0, $buffer.Length)
                $res.Close()
            } else {
                $meta = Get-RealDataMeta
                $payload = @{
                    ok = $true
                    status = "online"
                    autoWatch = $true
                    syncInProgress = $script:syncInProgress
                    timestamp = $meta.lastWriteDisplay
                    isoTimestamp = $meta.lastWriteIso
                } | ConvertTo-Json -Compress

                $buffer = [System.Text.Encoding]::UTF8.GetBytes($payload)
                $res.ContentType = "application/json; charset=utf-8"
                $res.ContentLength64 = $buffer.Length
                $res.StatusCode = 200
                $res.OutputStream.Write($buffer, 0, $buffer.Length)
                $res.Close()
            }
        }

        # Vigilancia automatica cada 15 segundos: detecta cambios en los Excel de OneDrive/SharePoint
        $now = Get-Date
        if (-not $script:syncInProgress -and ($now - $script:lastWatchCheck).TotalSeconds -ge 15) {
            $script:lastWatchCheck = $now
            $currentSig = Get-SharePointSignature
            $minsSinceLastSync = ($now - $script:lastSyncTime).TotalMinutes
            if ($currentSig -ne $script:lastSignature) {
                Invoke-SharePointSync "cambio detectado en Excel SharePoint" | Out-Null
            } elseif ($minsSinceLastSync -ge 5) {
                Invoke-SharePointSync "respaldo periodico 5m" | Out-Null
            }
        }
    } catch {
        if (-not $pendingContext -or $pendingContext.IsCompleted) {
            try { $pendingContext = $listener.BeginGetContext($null, $null) } catch {}
        }
    }
}
