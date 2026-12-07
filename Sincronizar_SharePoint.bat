@echo off
title WINET - Sincronizacion de Liquidaciones SharePoint
echo =======================================================================
echo   WINET TELECOM - ACTUALIZACION EN LINEA DESDE SHAREPOINT (ONEDRIVE)
echo =======================================================================
echo.
powershell -ExecutionPolicy Bypass -NoProfile -File "%~dp0sincronizar_sharepoint.ps1"
echo.
echo Presione cualquier tecla para cerrar esta ventana...
pause >nul
