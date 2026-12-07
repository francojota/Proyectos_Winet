@echo off
title WINET - Programar Actualizacion Automatica cada 30 minutos
echo =======================================================================
echo   WINET TELECOM - PROGRAMADOR DE ACTUALIZACION SHAREPOINT (CADA 30 MIN)
echo =======================================================================
echo.

set "VBS_PATH=%~dp0ejecutar_sync_oculto.vbs"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$taskName = 'WINET_Liquidaciones_Sync_30min'; " ^
  "$vbs = '%VBS_PATH%'; " ^
  "$action = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument ('//B //NoLogo \"' + $vbs + '\"'); " ^
  "$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30) -RepetitionDuration ([TimeSpan]::FromDays(3650)); " ^
  "$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 5); " ^
  "$principal = New-ScheduledTaskPrincipal -UserId ($env:USERDOMAIN + '\' + $env:USERNAME) -LogonType Interactive -RunLevel Limited; " ^
  "Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Actualiza automaticamente cada 30 minutos todos los dias los datos de liquidaciones desde SharePoint y muestra una ventana de notificacion si ocurre un error.' -Force | Out-Null; " ^
  "Get-ScheduledTaskInfo -TaskName $taskName | Select-Object TaskName, NextRunTime, LastRunTime, LastTaskResult | Format-List"

echo.
echo =======================================================================
echo   Tarea programada configurada correctamente (cada 30 min, todos los dias).
echo   Si falla la actualizacion, se abrira una ventana de notificacion
echo   reportando el motivo exacto.
echo =======================================================================
echo.
pause
