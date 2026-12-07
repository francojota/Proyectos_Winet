# =======================================================================
# WINET TELECOM - SERVICIO LOCAL DE SINCRONIZACION SHAREPOINT (PUERTO 8765)
# Permite que el boton "Sincronizar con SharePoint" del navegador ejecute
# sincronizar_sharepoint.ps1 en 1 clic y actualice real_data.js en vivo.
# =======================================================================

$port = 8765
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
    Write-Host "Servicio de Sincronizacion SharePoint WINET activo en http://localhost:$port/" -ForegroundColor Green
} catch {
    Write-Host "El servicio ya se encuentra activo en el puerto $port." -ForegroundColor Yellow
    exit
}

$syncScript = Join-Path $PSScriptRoot "sincronizar_sharepoint.ps1"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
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
            Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Ejecutando sincronizacion con SharePoint..." -ForegroundColor Cyan
            $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $syncScript 2>&1 | Out-String
            $hora = Get-Date -Format "dd/MM/yyyy HH:mm:ss"
            $payload = @{
                ok = $true
                timestamp = $hora
                message = "Sincronizacion con SharePoint completada"
                log = $output
            } | ConvertTo-Json -Compress

            $buffer = [System.Text.Encoding]::UTF8.GetBytes($payload)
            $res.ContentType = "application/json; charset=utf-8"
            $res.ContentLength64 = $buffer.Length
            $res.StatusCode = 200
            $res.OutputStream.Write($buffer, 0, $buffer.Length)
            $res.Close()
            Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Sincronizacion completada." -ForegroundColor Green
        } else {
            $buffer = [System.Text.Encoding]::UTF8.GetBytes('{"ok":true,"status":"online"}')
            $res.ContentType = "application/json; charset=utf-8"
            $res.ContentLength64 = $buffer.Length
            $res.StatusCode = 200
            $res.OutputStream.Write($buffer, 0, $buffer.Length)
            $res.Close()
        }
    } catch {
        # Continuar escuchando
    }
}
