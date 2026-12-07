@echo off
title WINET - Sistema de Seguimiento de Liquidaciones Verticales
echo =======================================================================
echo   WINET TELECOM - CONECTIVIDAD INTEGRADA
echo   Modulo de Consulta y Seguimiento de Liquidaciones por Contrata 2026
echo =======================================================================
echo.
echo Sincronizando libros Excel de las 13 Contratas desde SharePoint...
powershell -ExecutionPolicy Bypass -NoProfile -File "%~dp0sincronizar_sharepoint.ps1"
echo Iniciando servicio local para el boton Sincronizar con SharePoint...
start "" /min powershell -WindowStyle Hidden -ExecutionPolicy Bypass -NoProfile -File "%~dp0servicio_sharepoint.ps1"
echo.
echo Abriendo Sistema de Liquidaciones WINET en su navegador...
start "" "%~dp0index.html"
exit
