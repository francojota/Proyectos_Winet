# WINET TELECOM &bull; Guía Técnica del Sistema de Seguimiento de Liquidaciones 2026

## 1. Resumen Ejecutivo y Propósito
El **Sistema de Seguimiento y Consulta de Liquidaciones Verticales WINET 2026** ha sido diseñado bajo los estándares del **Brandbook WINET 2026** para consolidar, consultar y auditar en tiempo real el estado de liquidación de proyectos de fibra óptica vertical (FTTH en edificios y predios residenciales/comerciales).

El módulo realiza un **barrido automático** sobre los libros de trabajo de cada empresa contratista, leyendo prioritariamente la hoja **`PREDIOS`** para generar métricas concretas, semáforos de riesgo y control de SLAs.

---

## 2. Contratas Integradas Oficialmente (13 Contratas)
El sistema reconoce e indexa automáticamente los libros de las 13 contratas activas en la carpeta de SharePoint:
1. **B&H INPROSOL**
2. **CRUZOLI**
3. **DATANTENNA**
4. **EJAS**
5. **F&S QUIROZ**
6. **H&M**
7. **INETEL**
8. **JOV**
9. **OLMA**
10. **SGM**
11. **SLIC**
12. **SODEXTEL**
13. **YOFC**

---

## 3. Conexión con la Carpeta de SharePoint
El origen de los datos es la biblioteca oficial de SharePoint:
`https://winetpe.sharepoint.com/sites/ContruccionyPlanificaciondeProyectosVerticales/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FContruccionyPlanificaciondeProyectosVerticales%2FDocumentos%20compartidos%2FLIQUIDACION%20VERTICAL%2FLIQUIDACIONES%202026%2FSEGUIMIENTO%20DE%20LIQUIDACIONES%20POR%20CONTRATA&viewid=57056464%2Dd75f%2D4989%2D994d%2Dcf448e2e963b`

### Método Recomendado de Sincronización Automática:
1. Ingrese a la carpeta en SharePoint mediante el navegador.
2. Haga clic en el botón superior **"Sincronizar" (Sync)** de OneDrive.
3. Windows creará un acceso directo local en su Explorador de Archivos (bajo `C:\Users\fjota\OneDrive - WI-NET TELECOM\` o carpeta corporativa).
4. En el módulo web, puede arrastrar directamente los libros `.xlsx` de las carpetas de las contratas a la pestaña **"Importador Masivo"**, o seleccionarlos en bloque.

---

## 4. Estructura y Columnas Recomendadas en la Hoja `PREDIOS`
Para garantizar un seguimiento óptimo y sin fricciones, cada libro Excel de contrata debe mantener en su hoja **`PREDIOS`** las siguientes columnas clave (el motor es resiliente y reconoce nombres alternativos):

| Campo Clave | Nombres Reconocidos en Excel | Tipo / Formato | Propósito en el Sistema |
| :--- | :--- | :--- | :--- |
| **ID Predio** | `ID REGISTRO`, `CODIGO PROYECTO`, `ID PREDIO`, `ID`, `CODIGO` | Numérico / Texto (ej: 11885) | Identificador unívoco del edificio. |
| **Nombre Edificio** | `NOMBRE DEL EDIFICIO`, `EDIFICIO`, `PREDIO` | Texto (ej: Edificio Amati) | Nombre comercial del predio. |
| **Contrata** | `CONTRATA`, `CONTRATISTA` | Texto (ej: EJAS) | Si no existe, se deduce del nombre del archivo. |
| **Distrito** | `DISTRITO`, `CIUDAD`, `ZONA` | Texto (ej: Miraflores) | Agrupación geográfica. |
| **Dirección** | `DIRECCIÓN`, `DIRECCION`, `CALLE` | Texto | Ubicación física para inspección técnica. |
| **Estado Liquidación** | `STATUS`, `ESTADO`, `SUB STATUS`, `ESTADO LIQUIDACION` | Texto (`LIQUIDADO`, `EN REVISION`, `CON OBSERVACIONES`, etc.) | Alimenta los KPIs y semáforos. |
| **Tipo Observación** | `TIPO DE OBSERVACION`, `MOTIVO STATUS`, `MOTIVO` | Texto (`OTDR`, `AS-BUILT`, `METRADOS`, `ACTAS`) | Clasifica el motivo de retraso. |
| **Detalle Observación** | `OBSERVACIONES`, `DETALLE`, `COMENTARIOS STATUS` | Texto | Explicación técnica de la deficiencia. |
| **Días en Gestión / SLA** | `DIAS`, `SLA`, `DIAS EN GESTION` | Entero | Control de semáforo (Normal &le;5d, Alerta 6-10d, Crítico &gt;10d). |
| **Capacidad FTTH** | `PISOS`, `TOTAL HOGARES`, `TOTAL PUERTOS`, `CAJAS NAP` | Numérico | Dimensión de infraestructura y densidad. |
| **Monto Liquidado** | `MONTO`, `VALOR`, `TOTAL S/` | Decimal (S/.) | Cierre financiero y valorización de la obra. |

---

## 5. Criterios de Aceptación Técnica de Liquidación Vertical WINET
1. **Planos As-Built (CAD & KMZ):** Trazado exacto de cable riser vertical y acometida exterior (PEXT).
2. **Protocolo OTDR:** Empalmes con atenuación &le; 0.10 dB y niveles de potencia dentro del umbral de diseño.
3. **Diagrama Unifilar:** Correspondencia fiel entre mufa troncal, splitters y cajas NAP por nivel.
4. **Ficha TSS & Metrados:** Conciliación estricta entre metrado ejecutado y presupuesto adjudicado.
5. **Acta de Entrega:** Firma de conformidad de supervisión y junta de administración.

---

## 6. Ejecución del Programa
- Para iniciar el sistema, simplemente haga doble clic en el archivo **`Iniciar_Liquidaciones.bat`** ubicado en la carpeta `Software de liquidaciones`.
- Se abrirá automáticamente en su navegador web predeterminado.
