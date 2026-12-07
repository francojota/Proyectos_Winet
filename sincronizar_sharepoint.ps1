# =======================================================================
# WINET TELECOM - SINCRONIZADOR DE DATOS SHAREPOINT (13 CONTRATAS)
# Origen SharePoint: https://winetpe.sharepoint.com/sites/ContruccionyPlanificaciondeProyectosVerticales/.../SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA
# Lee la hoja PREDIOS de cada contratista y consolida la base en real_data.js
# =======================================================================

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$sharePointUrl = "https://winetpe.sharepoint.com/sites/ContruccionyPlanificaciondeProyectosVerticales/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FContruccionyPlanificaciondeProyectosVerticales%2FDocumentos%20compartidos%2FLIQUIDACION%20VERTICAL%2FLIQUIDACIONES%202026%2FSEGUIMIENTO%20DE%20LIQUIDACIONES%20POR%20CONTRATA&viewid=57056464%2Dd75f%2D4989%2D994d%2Dcf448e2e963b"

$userRoot = $env:USERPROFILE
$possiblePaths = @(
    (Join-Path $userRoot 'winet\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'winet\Contruccion y Planificacion de Proyectos Verticales - Documentos\LIQUIDACION VERTICAL\LIQUIDACIONES 2026\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'winet\Contruccion y Planificacion de Proyectos Verticales - LIQUIDACIONES 2026\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'OneDrive - winet\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'OneDrive - winet\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'OneDrive - winet\LIQUIDACION VERTICAL\LIQUIDACIONES 2026\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'OneDrive - WI-NET TELECOM\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'OneDrive - WI-NET TELECOM\Contruccion y Planificacion de Proyectos Verticales - LIQUIDACIONES 2026\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'WI-NET TELECOM\Contruccion y Planificacion de Proyectos Verticales - SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA'),
    (Join-Path $userRoot 'WI-NET TELECOM\Contruccion y Planificacion de Proyectos Verticales - LIQUIDACIONES 2026\SEGUIMIENTO DE LIQUIDACIONES POR CONTRATA')
) | Select-Object -Unique

$contratasOficiales = @(
    'B&H INPROSOL', 'CRUZOLI', 'DATANTENNA', 'EJAS', 'F&S QUIROZ',
    'H&M', 'INETEL', 'JOV', 'OLMA', 'SGM', 'SLIC', 'SODEXTEL', 'YOFC'
)

$outputJs = Join-Path $PSScriptRoot 'real_data.js'
$statusJsonPath = Join-Path $PSScriptRoot 'sync_status.json'

$syncErrors = [System.Collections.Generic.List[string]]::new()
$bestFilesByContrata = @{}
$detectedPaths = [System.Collections.Generic.List[string]]::new()
$accessDeniedPaths = [System.Collections.Generic.List[string]]::new()

function Write-SyncStatusFile {
    param(
        [bool]$Ok,
        [int]$TotalPredios,
        [int]$FilesLoaded,
        [string[]]$MissingContratas,
        [string[]]$Errors,
        [string]$SummaryMessage
    )
    $statusObj = [PSCustomObject]@{
        ok = $Ok
        timestamp = (Get-Date -Format "dd/MM/yyyy HH:mm:ss")
        isoTimestamp = (Get-Date -Format "yyyy-MM-ddTHH:mm:ss")
        totalPredios = $TotalPredios
        filesLoaded = $FilesLoaded
        expectedContratas = $contratasOficiales.Count
        missingContratas = @($MissingContratas)
        errors = @($Errors)
        message = $SummaryMessage
    }
    try {
        $statusJson = $statusObj | ConvertTo-Json -Depth 4
        [System.IO.File]::WriteAllText($statusJsonPath, $statusJson, [System.Text.Encoding]::UTF8)
    } catch {
        Write-Host "No se pudo escribir sync_status.json: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

foreach ($p in $possiblePaths) {
    try {
        if (Test-Path -LiteralPath $p -ErrorAction Stop) {
            $foundFiles = Get-ChildItem -Path $p -Recurse -Filter "*.xlsx" -ErrorAction SilentlyContinue | Where-Object { -not $_.Name.StartsWith('~$') }
            if ($foundFiles.Count -gt 0) {
                $detectedPaths.Add($p)
                foreach ($f in $foundFiles) {
                    $cKey = $f.Directory.Name.ToUpper().Trim()
                    foreach ($co in $contratasOficiales) {
                        if ($f.Name.ToUpper().Contains($co) -or $cKey -eq $co) {
                            $cKey = $co
                            break
                        }
                    }
                    if (-not $bestFilesByContrata.ContainsKey($cKey) -or $f.LastWriteTime -gt $bestFilesByContrata[$cKey].LastWriteTime) {
                        $bestFilesByContrata[$cKey] = $f
                    }
                }
            }
        }
    } catch {
        $accessDeniedPaths.Add("$p ($($_.Exception.Message))")
    }
}

Write-Host "=======================================================================" -ForegroundColor DarkGreen
Write-Host " WINET TELECOM - EXTRACCION DE SEGUIMIENTO EN LINEA (SHAREPOINT 2026)" -ForegroundColor Green
Write-Host " SharePoint URL: https://winetpe.sharepoint.com/sites/ContruccionyPlanificaciondeProyectosVerticales/" -ForegroundColor Gray
if ($detectedPaths.Count -gt 0) {
    Write-Host " Rutas locales sincronizadas detectadas: $($detectedPaths -join ' | ')" -ForegroundColor Gray
}
Write-Host "=======================================================================" -ForegroundColor DarkGreen

if ($bestFilesByContrata.Count -eq 0) {
    $oneDriveProc = Get-Process -Name "OneDrive" -ErrorAction SilentlyContinue
    $reason = if ($accessDeniedPaths.Count -gt 0) {
        "Acceso denegado o carpeta SharePoint bloqueada: $($accessDeniedPaths -join '; ')"
    } elseif (-not $oneDriveProc) {
        "No se encontraron archivos Excel de SharePoint y el cliente de OneDrive no se encuentra en ejecución."
    } else {
        "No se encontraron archivos Excel (.xlsx) en las rutas locales sincronizadas de SharePoint. Verifique que la biblioteca esté sincronizada en OneDrive."
    }
    $syncErrors.Add($reason)
    Write-Host "ALERTA: $reason" -ForegroundColor Red
    Write-Host "Por favor sincronice la biblioteca desde SharePoint ($sharePointUrl)." -ForegroundColor Yellow
    Write-SyncStatusFile -Ok $false -TotalPredios 0 -FilesLoaded 0 -MissingContratas $contratasOficiales -Errors $syncErrors.ToArray() -SummaryMessage $reason
    exit 1
}

$files = $bestFilesByContrata.Values | Sort-Object Name
Write-Host "Libros Excel mas recientes seleccionados: $($files.Count)" -ForegroundColor Cyan

$allPredios = [System.Collections.Generic.List[PSObject]]::new()
$monthSummary = @{}
$loadedContratas = [System.Collections.Generic.List[string]]::new()

function NormalizeDateString($rawVal) {
    if ([string]::IsNullOrWhiteSpace($rawVal)) { return "" }
    $s = "$rawVal".Trim()
    if ($s -in @('-', '0', 'F.I', 'F.I.', 'N.A', 'N.A.', 'NA', 'N/A', 'S/F', 'PENDIENTE', 'SIN FECHA', 'NULL', 'UNDEFINED', 'NO APLICA')) {
        return ""
    }

    # 1. Serial numerico de Excel (ej: 46027 -> 2026-01-05)
    if ($s -as [double] -and [double]$s -gt 30000 -and [double]$s -lt 65000) {
        $baseDate = Get-Date "1899-12-30"
        $d = $baseDate.AddDays([Math]::Floor([double]$s))
        return $d.ToString("yyyy-MM-dd")
    }

    # 2. Formato ISO ya normalizado YYYY-MM-DD
    if ($s -match '^(\d{4})-(\d{1,2})-(\d{1,2})') {
        $y = [int]$Matches[1]
        $m = [int]$Matches[2]
        $day = [int]$Matches[3]
        if ($m -ge 1 -and $m -le 12 -and $day -ge 1 -and $day -le 31) {
            $maxDay = [DateTime]::DaysInMonth($y, $m)
            if ($day -gt $maxDay) { $day = $maxDay }
            return ("{0:D4}-{1:D2}-{2:D2}" -f $y, $m, $day)
        }
    }

    # 3. Formato DD/MM/YYYY o DD-MM-YYYY o errores tipograficos como 28/0872026 o 22/07&2026
    if ($s -match '(\d{1,2})[/\-&\.](\d{1,2})[/\-&\.7]?(\d{4})') {
        $day = [int]$Matches[1]
        $m = [int]$Matches[2]
        $y = [int]$Matches[3]
        if ($m -gt 12 -and $day -le 12) {
            $tmp = $day; $day = $m; $m = $tmp
        }
        if ($y -ge 2020 -and $y -le 2035 -and $m -ge 1 -and $m -le 12 -and $day -ge 1 -and $day -le 31) {
            $maxDay = [DateTime]::DaysInMonth($y, $m)
            if ($day -gt $maxDay) { $day = $maxDay }
            return ("{0:D4}-{1:D2}-{2:D2}" -f $y, $m, $day)
        }
    }

    # 4. Formato corto DD/MM/YY
    if ($s -match '^(\d{1,2})[/\-&\.](\d{1,2})[/\-&\.](\d{2})$') {
        $day = [int]$Matches[1]
        $m = [int]$Matches[2]
        $y = 2000 + [int]$Matches[3]
        if ($m -gt 12 -and $day -le 12) {
            $tmp = $day; $day = $m; $m = $tmp
        }
        if ($m -ge 1 -and $m -le 12 -and $day -ge 1 -and $day -le 31) {
            $maxDay = [DateTime]::DaysInMonth($y, $m)
            if ($day -gt $maxDay) { $day = $maxDay }
            return ("{0:D4}-{1:D2}-{2:D2}" -f $y, $m, $day)
        }
    }

    return ""
}

function NormalizeLiquidacionMonth($rawMesVal, $fallbackIsoDate) {
    $m = if ($rawMesVal) { "$rawMesVal".Trim().ToLower() } else { "" }
    # Si la fecha de habilitacion (Col D) es de Octubre (2026-10) y en Col L se arrastro Setiembre (ej. EJAS filas 639-725), corresponde a Octubre
    if ($fallbackIsoDate -match '^2026-10-\d{2}$' -and ($m -match '^se(p|t)' -or [string]::IsNullOrWhiteSpace($m))) {
        return 'octubre'
    }
    switch -Regex ($m) {
        '^ene'        { return 'enero' }
        '^feb'        { return 'febrero' }
        '^mar'        { return 'marzo' }
        '^abr'        { return 'abril' }
        '^may'        { return 'mayo' }
        '^jun'        { return 'junio' }
        '^jul'        { return 'julio' }
        '^ago'        { return 'agosto' }
        '^se(p|t)'    { return 'septiembre' }
        '^oct'        { return 'octubre' }
        '^nov'        { return 'noviembre' }
        '^dic'        { return 'diciembre' }
    }
    if ($fallbackIsoDate -match '^\d{4}-(\d{2})-\d{2}') {
        $monthNames = @('', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre')
        $mIdx = [int]$Matches[1]
        if ($mIdx -ge 1 -and $mIdx -le 12) { return $monthNames[$mIdx] }
    }
    if ($m) { return $m }
    return '2026'
}

foreach ($f in $files) {
    $contrataFolder = $f.Directory.Name.ToUpper().Trim()
    foreach ($co in $contratasOficiales) {
        if ($f.Name.ToUpper().Contains($co) -or $contrataFolder -eq $co) {
            $contrataFolder = $co
            break
        }
    }
    if ($contrataFolder -eq 'SLICPARTNER') { $contrataFolder = 'SLIC' }
    if ($contrataFolder -eq 'INPROSOL') { $contrataFolder = 'B&H INPROSOL' }

    Write-Host "  -> Sincronizando $($f.Name) [$contrataFolder] (Modificado: $($f.LastWriteTime.ToString('dd/MM/yyyy HH:mm')))..." -ForegroundColor White
    
    $zip = $null
    $fileStream = $null
    try {
        $fileStream = [System.IO.File]::Open($f.FullName, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
        $zip = New-Object System.IO.Compression.ZipArchive($fileStream, [System.IO.Compression.ZipArchiveMode]::Read)
        
        # 1. Leer sharedStrings usando InnerText para preservar textos con xml:space="preserve"
        $ssEntry = $zip.GetEntry('xl/sharedStrings.xml')
        $sharedStrings = [System.Collections.Generic.List[string]]::new()
        if ($ssEntry) {
            $stream = $ssEntry.Open()
            $reader = New-Object System.IO.StreamReader($stream)
            $ssXml = [xml]$reader.ReadToEnd()
            $reader.Close(); $stream.Close()
            
            foreach ($si in $ssXml.sst.si) {
                if ($null -ne $si.InnerText) {
                    $sharedStrings.Add("$($si.InnerText)")
                } else {
                    $sharedStrings.Add("")
                }
            }
        }
        
        # 2. Workbook y ubicacion de PREDIOS
        $wbEntry = $zip.GetEntry('xl/workbook.xml')
        $stream = $wbEntry.Open()
        $reader = New-Object System.IO.StreamReader($stream)
        $wbXml = [xml]$reader.ReadToEnd()
        $reader.Close(); $stream.Close()
        
        $prediosSheet = $wbXml.workbook.sheets.sheet | Where-Object { $_.name.Trim().ToUpper() -eq 'PREDIOS' }
        if (-not $prediosSheet) {
            $prediosSheet = $wbXml.workbook.sheets.sheet | Select-Object -First 1
        }
        
        $relId = $prediosSheet.id
        $relsEntry = $zip.GetEntry('xl/_rels/workbook.xml.rels')
        $stream = $relsEntry.Open()
        $reader = New-Object System.IO.StreamReader($stream)
        $relsXml = [xml]$reader.ReadToEnd()
        $reader.Close(); $stream.Close()
        
        $targetPath = ($relsXml.Relationships.Relationship | Where-Object { $_.Id -eq $relId }).Target
        $targetPath = "xl/" + $targetPath.Replace('xl/', '')
        
        $sheetEntry = $zip.GetEntry($targetPath)
        if ($sheetEntry) {
            $stream = $sheetEntry.Open()
            $reader = New-Object System.IO.StreamReader($stream)
            $sheetXml = [xml]$reader.ReadToEnd()
            $reader.Close(); $stream.Close()
            
            # Mapear cabeceras dinamicamente para soportar columnas desplazadas (ej. SGM, OLMA, CRUZOLI, EJAS, INETEL)
            $headerMap = @{}
            $colByHeader = @{}
            $row1 = $sheetXml.worksheet.sheetData.row | Where-Object { [int]$_.r -eq 1 }
            if ($row1) {
                foreach ($c in $row1.c) {
                    $colLetter = $c.r -replace '\d+', ''
                    $val = ""
                    if ($c.t -eq 's') {
                        $idx = [int]$c.v
                        if ($idx -lt $sharedStrings.Count) { $val = $sharedStrings[$idx] }
                    } elseif ($c.is) {
                        $val = $c.is.InnerText
                    } elseif ($c.v) {
                        $val = if ($c.v -is [string]) { $c.v } else { $c.v.InnerText }
                    }
                    $cleanHeader = ("$val" -replace '\s+', ' ').Trim().ToUpper()
                    $headerMap[$colLetter] = $cleanHeader
                    if ($cleanHeader -and -not $colByHeader.ContainsKey($cleanHeader)) {
                        $colByHeader[$cleanHeader] = $colLetter
                    }
                }
            }

            $colMesLiq = if ($colByHeader['MES DE LIQUIDACION']) { $colByHeader['MES DE LIQUIDACION'] } else { 'L' }
            $colTotalLiq = if ($colByHeader['TOTAL LIQUIDADO']) { $colByHeader['TOTAL LIQUIDADO'] } else { 'AL' }
            $colPuertos = if ($colByHeader['PUERTOS HABILITADOS']) { $colByHeader['PUERTOS HABILITADOS'] } else { 'AN' }
            $colLinkEntregables = if ($colByHeader['LINK ENTREGABLES CONTRATA']) { $colByHeader['LINK ENTREGABLES CONTRATA'] } else { 'AD' }
            $colObsWin = if ($colByHeader['OBSERVACIONES DE WIN']) { $colByHeader['OBSERVACIONES DE WIN'] } else { 'AG' }
            
            $dataRows = $sheetXml.worksheet.sheetData.row | Where-Object { [int]$_.r -gt 1 }
            $countContrata = 0
            foreach ($r in $dataRows) {
                $rowNum = [int]$r.r
                $cellDict = @{}
                foreach ($c in $r.c) {
                    $colLetter = $c.r -replace '\d+', ''
                    $val = ""
                    if ($c.t -eq 's') {
                        $idx = [int]$c.v
                        if ($idx -lt $sharedStrings.Count) { $val = $sharedStrings[$idx] }
                    } elseif ($c.is) {
                        $val = $c.is.InnerText
                    } elseif ($c.v) {
                        $val = if ($c.v -is [string]) { $c.v } else { $c.v.InnerText }
                    }
                    $cellDict[$colLetter] = "$val".Trim()
                }
                
                $id = $cellDict['A']
                $proyecto = $cellDict['C']
                if ([string]::IsNullOrWhiteSpace($id) -and [string]::IsNullOrWhiteSpace($proyecto)) {
                    continue
                }
                # Omitir filas auxiliares de listas desplegables en Excel (sin ID y sin fecha/status de predio)
                if ([string]::IsNullOrWhiteSpace($id) -and ([string]::IsNullOrWhiteSpace($cellDict['D']) -and [string]::IsNullOrWhiteSpace($cellDict['N']))) {
                    continue
                }

                $dHabilitacion = NormalizeDateString $cellDict['D']
                $rawMesColL = if ($cellDict[$colMesLiq]) { $cellDict[$colMesLiq].Trim() } else { "" }
                $normalizedMes = NormalizeLiquidacionMonth $rawMesColL $dHabilitacion
                $monthSummary[$normalizedMes] = ($monthSummary[$normalizedMes] + 1)

                $dColQ = NormalizeDateString $cellDict['Q']
                $dColR = NormalizeDateString $cellDict['R']
                $dColS = NormalizeDateString $cellDict['S']
                $dColT = NormalizeDateString $cellDict['T']
                $dColU = NormalizeDateString $cellDict['U']
                $dColV = NormalizeDateString $cellDict['V']
                $valColW = if ($cellDict['W']) { $cellDict['W'].Trim() } else { "" }
                $dColX = NormalizeDateString $cellDict['X']
                $dColY = NormalizeDateString $cellDict['Y']
                $dColZ = NormalizeDateString $cellDict['Z']
                $dColAA = NormalizeDateString $cellDict['AA']

                $rawMonto = $cellDict[$colTotalLiq]
                $montoVal = 3500.00
                if (-not [string]::IsNullOrWhiteSpace($rawMonto) -and ($rawMonto -as [double])) {
                    $parsedMonto = [double]$rawMonto
                    if ($parsedMonto -gt 0) { $montoVal = [Math]::Round($parsedMonto, 2) }
                }

                $rawPuertos = $cellDict[$colPuertos]
                $puertosVal = 24
                if (-not [string]::IsNullOrWhiteSpace($rawPuertos) -and ($rawPuertos -as [int])) {
                    $puertosVal = [int]$rawPuertos
                }

                # Siempre priorizar el libro/carpeta oficial de la contrata para evitar errores de tipeo en columna AB
                $contrataVal = $contrataFolder
                
                $obj = [PSCustomObject]@{
                    id = if ($id) { $id } else { "P" + $rowNum }
                    id_asociado = $cellDict['B']
                    proyecto = if ($proyecto) { $proyecto } else { "PREDIO " + $id }
                    fila_excel = $rowNum
                    archivo_excel = $f.Name
                    fecha_habilitacion = $dHabilitacion
                    tipo_trabajo = if ($cellDict['E']) { $cellDict['E'] } else { 'PEXT' }
                    canal = if ($cellDict['F']) { $cellDict['F'] } else { 'WINET' }
                    supervisor = if ($cellDict['G']) { $cellDict['G'] } else { 'SUPERVISOR' }
                    coordinador = if ($cellDict['H']) { $cellDict['H'] } else { 'COORDINADOR' }
                    bloque = if ($cellDict['I']) { $cellDict['I'] } else { 'BLOQUE 1' }
                    estado_operativo = if ($cellDict['J']) { $cellDict['J'] } else { 'HABILITADO' }
                    tipo_construccion = if ($cellDict['K']) { $cellDict['K'] } else { 'REGULAR' }
                    mes_liquidacion = $normalizedMes
                    mes_liquidacion_raw = if ($rawMesColL) { $rawMesColL.ToUpper() } else { $normalizedMes.ToUpper() }
                    fase = if ($cellDict['M']) { $cellDict['M'] } else { 'CONTROL' }
                    status = if ($cellDict['N']) { $cellDict['N'] } else { 'EN SEGUIMIENTO' }
                    responsable = if ($cellDict['O']) { $cellDict['O'] } else { 'CONTROL' }
                    liquidador = if ($cellDict['P']) { $cellDict['P'] } else { 'LIQUIDADOR' }
                    # Columnas de Avance Q a AA segun SharePoint
                    fecha_carga_entregables = $dColQ
                    fecha_observado = $dColR
                    fecha_subsanacion = $dColS
                    fecha_firma_liquidador = $dColT
                    fecha_firma_supervisor = $dColU
                    fecha_envio_acta_gis = $dColV
                    fecha_envio_rq = $dColV
                    nro_ficha_resumen = $valColW
                    fecha_carga_fr_acta_gis = $dColX
                    fecha_firma_acta_gis = $dColX
                    fecha_obs_ficha_resumen = $dColY
                    fecha_sub_ficha_resumen = $dColZ
                    fecha_envio_control_adm = $dColAA

                    col_q_carga_entregables = $dColQ
                    col_r_observacion1 = $dColR
                    col_s_subsanacion1 = $dColS
                    col_t_firma_liquidador = $dColT
                    col_u_firma_supervisor = $dColU
                    col_v_envio_acta_gis = $dColV
                    col_w_nro_ficha_resumen = $valColW
                    col_x_carga_fr_acta_gis = $dColX
                    col_y_obs_ficha_resumen = $dColY
                    col_z_sub_ficha_resumen = $dColZ
                    col_aa_envio_acta_fr_control = $dColAA

                    contrata = $contrataVal
                    link_entregables = $cellDict[$colLinkEntregables]
                    observaciones = $cellDict[$colObsWin]
                    monto_s = $montoVal
                    puertos = $puertosVal
                }
                
                $allPredios.Add($obj)
                $countContrata++
            }
            if ($countContrata -eq 0) {
                $syncErrors.Add("El archivo '$($f.Name)' [$contrataFolder] no contiene registros validos en la hoja PREDIOS.")
            } else {
                $loadedContratas.Add($contrataFolder)
            }
            Write-Host "     -> $countContrata registros cargados de $contrataFolder" -ForegroundColor Gray
        } else {
            $syncErrors.Add("No se encontro la hoja PREDIOS en '$($f.Name)' [$contrataFolder].")
        }
    } catch {
        $errMsg = "Error leyendo '$($f.Name)' [$contrataFolder]: $($_.Exception.Message)"
        $syncErrors.Add($errMsg)
        Write-Host "     -> $errMsg" -ForegroundColor Red
    } finally {
        if ($zip) { $zip.Dispose() }
        if ($fileStream) { $fileStream.Dispose() }
    }
}

$missingContratas = @($contratasOficiales | Where-Object { $_ -notin $loadedContratas })
if ($missingContratas.Count -gt 0) {
    $syncErrors.Add("Faltaron libros de contratas por cargar: $($missingContratas -join ', ').")
}

Write-Host "Total general consolidado: $($allPredios.Count) predios." -ForegroundColor Green
Write-Host "Desglose por Mes de Liquidacion (Columna L):" -ForegroundColor Cyan
foreach ($mk in ($monthSummary.Keys | Sort-Object)) {
    Write-Host "   - $mk : $($monthSummary[$mk]) predios" -ForegroundColor Gray
}

if ($allPredios.Count -eq 0) {
    $errNoData = "La sincronizacion finalizo con 0 predios cargados. No se sobrescribio real_data.js."
    $syncErrors.Add($errNoData)
    Write-Host "ERROR: $errNoData" -ForegroundColor Red
    Write-SyncStatusFile -Ok $false -TotalPredios 0 -FilesLoaded $loadedContratas.Count -MissingContratas $missingContratas -Errors $syncErrors.ToArray() -SummaryMessage $errNoData
    exit 1
}

try {
    $syncTimestamp = Get-Date -Format "dd/MM/yyyy HH:mm:ss"
    $syncIso = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"
    $json = $allPredios | ConvertTo-Json -Depth 4 -Compress
    $metaJson = @{
        timestamp = $syncTimestamp
        isoTimestamp = $syncIso
        total = $allPredios.Count
        contratas = $loadedContratas.Count
        ok = ($syncErrors.Count -eq 0)
    } | ConvertTo-Json -Compress
    $jsContent = "window.REAL_PREDIOS_DATA = $json;`nwindow.REAL_DATA_SYNC_META = $metaJson;"
    [System.IO.File]::WriteAllText($outputJs, $jsContent, [System.Text.Encoding]::UTF8)
    Write-Host "Base de datos actualizada con exito en $outputJs" -ForegroundColor Green
} catch {
    $writeErr = "Error al guardar real_data.js (archivo bloqueado o sin permisos): $($_.Exception.Message)"
    $syncErrors.Add($writeErr)
    Write-Host "ERROR: $writeErr" -ForegroundColor Red
    Write-SyncStatusFile -Ok $false -TotalPredios $allPredios.Count -FilesLoaded $loadedContratas.Count -MissingContratas $missingContratas -Errors $syncErrors.ToArray() -SummaryMessage $writeErr
    exit 1
}

if ($syncErrors.Count -gt 0) {
    $partialMsg = "Actualizacion incompleta ($($allPredios.Count) predios, $($loadedContratas.Count)/13 contratas): $($syncErrors -join ' | ')"
    Write-SyncStatusFile -Ok $false -TotalPredios $allPredios.Count -FilesLoaded $loadedContratas.Count -MissingContratas $missingContratas -Errors $syncErrors.ToArray() -SummaryMessage $partialMsg
    exit 1
}

Write-SyncStatusFile -Ok $true -TotalPredios $allPredios.Count -FilesLoaded $loadedContratas.Count -MissingContratas @() -Errors @() -SummaryMessage "Sincronizacion exitosa: $($allPredios.Count) predios consolidados de $($loadedContratas.Count) contratas."
exit 0
