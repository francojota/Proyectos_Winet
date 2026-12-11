/**
 * =========================================================================
 * WINET TELECOM - MOTOR DE LIQUIDACIONES Y BI GERENCIAL 2026
 * Conexión en Línea a SharePoint (Auto-Refresh y File System Access API)
 * Seguimiento por Contratista & Dashboard BI Gerencial
 * =========================================================================
 */

// MATRIZ OFICIAL DE FLUJO Y RESPONSABILIDAD (IMAGEN 3 & IMAGEN 4)
const OFFICIAL_STATUSES = [
  { fase: 'CARGA FICHA', status: 'PENDIENTE ENTREGABLES', responsable: 'CONTRATA', icon: 'fa-file-upload', color: '#eab308' },
  { fase: 'REVISION FICHA', status: 'ENTREGABLES CARGADOS', responsable: 'LIQUIDADOR', icon: 'fa-folder-open', color: '#0284c7' },
  { fase: 'REVISION FICHA', status: 'FICHA OBSERVADA', responsable: 'CONTRATA', icon: 'fa-exclamation-circle', color: '#ef4444' },
  { fase: 'REVISION FICHA', status: 'FICHA SUBSANADA', responsable: 'LIQUIDADOR', icon: 'fa-check-circle', color: '#0284c7' },
  { fase: 'FIRMA DE FICHA', status: 'FIRMA DEL SUPERVISOR', responsable: 'SUPERVISOR', icon: 'fa-signature', color: '#f97316' },
  { fase: 'FIRMA DE FICHA', status: 'FICHA INDIVIDUAL PENDIENTE', responsable: 'JEFATURA', icon: 'fa-user-tie', color: '#e11d48' },
  { fase: 'FIRMA DE FICHA', status: 'FICHA INDIVIDUAL FIRMADA', responsable: 'LIQUIDADOR', icon: 'fa-stamp', color: '#0284c7' },
  { fase: 'ACTA Y RESUMEN', status: 'CREACION ACTA GIS', responsable: 'LIQUIDADOR', icon: 'fa-map-marked-alt', color: '#6366f1' },
  { fase: 'ACTA Y RESUMEN', status: 'CREACION FICHA RESUMEN', responsable: 'CONTRATA', icon: 'fa-file-invoice', color: '#eab308' },
  { fase: 'ACTA Y RESUMEN', status: 'REVISION FICHA RESUMEN', responsable: 'LIQUIDADOR', icon: 'fa-glasses', color: '#6366f1' },
  { fase: 'ACTA Y RESUMEN', status: 'FICHA RESUMEN OBSERVADA', responsable: 'CONTRATA', icon: 'fa-exclamation-triangle', color: '#ef4444' },
  { fase: 'ACTA Y RESUMEN', status: 'FICHA RESUMEN SUBSANADA', responsable: 'LIQUIDADOR', icon: 'fa-check-double', color: '#6366f1' },
  { fase: 'CONTROL', status: 'SOLICITUD DE RQ', responsable: 'CONTROL', icon: 'fa-receipt', color: '#005B0F' }
];

const MESES_OFICIALES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// CONTRATAS CON LAS QUE SE DEJÓ DE TRABAJAR (AGRUPADAS EN LA PARTE INFERIOR Y RESALTADAS EN PLOMO SEGÚN IMAGEN 2 Y 3)
const CONTRATAS_INACTIVAS = ['SGM', 'H&M', 'CRUZOLI', 'INETEL', 'YOFC', 'SODEXTEL'];

// MATRIZ OFICIAL DE COLUMNAS DE AVANCE (Q A AA) Y RESPONSABILIDADES SEGÚN IMAGEN 1 E IMAGEN 2
const COLUMNAS_AVANCE = [
  // --- CONTRATA (2 columnas) ---
  {
    col: 'Q',
    field: 'col_q_carga_entregables',
    legacyField: 'fecha_carga_entregables',
    titulo: 'FECHA DE CARGA DE ENTREGABLES',
    responsable: 'CONTRATA',
    sub: 'Carga inicial de entregables técnicos',
    chartId: 'chartColQ',
    badgeId: 'badgeColQ',
    color: '#16a34a',
    entityKey: 'contrata'
  },
  {
    col: 'S',
    field: 'col_s_subsanacion1',
    legacyField: 'fecha_subsanacion',
    titulo: 'FECHA DE SUBSANACION1',
    responsable: 'CONTRATA',
    sub: 'Levantamiento de observaciones por contrata',
    chartId: 'chartColS',
    badgeId: 'badgeColS',
    color: '#15803d',
    entityKey: 'contrata'
  },

  // --- SUPERVISOR (2 columnas) ---
  {
    col: 'U',
    field: 'col_u_firma_supervisor',
    legacyField: 'fecha_firma_supervisor',
    titulo: 'FECHA FIRMA SUPERVISOR',
    responsable: 'SUPERVISOR',
    sub: 'Firma de visado y conformidad técnica',
    chartId: 'chartColU',
    badgeId: 'badgeColU',
    color: '#0284c7',
    entityKey: 'supervisor'
  },
  {
    col: 'Z',
    field: 'col_z_sub_ficha_resumen',
    legacyField: 'fecha_sub_ficha_resumen',
    titulo: 'FECHA DE SUB FICHA RESUMEN',
    responsable: 'SUPERVISOR',
    sub: 'Subsanación / visado de ficha resumen por supervisor',
    chartId: 'chartColZ',
    badgeId: 'badgeColZ',
    color: '#0369a1',
    entityKey: 'supervisor'
  },

  // --- LIQUIDADOR (7 columnas) ---
  {
    col: 'R',
    field: 'col_r_observacion1',
    legacyField: 'fecha_observado',
    titulo: 'FECHA DE OBSERVACION1',
    responsable: 'LIQUIDADOR',
    sub: 'Primera revisión técnica y emisión de observaciones',
    chartId: 'chartColR',
    badgeId: 'badgeColR',
    color: '#dc2626',
    entityKey: 'liquidador'
  },
  {
    col: 'T',
    field: 'col_t_firma_liquidador',
    legacyField: 'fecha_firma_liquidador',
    titulo: 'FECHA FIRMA DE LIQUIDADOR',
    responsable: 'LIQUIDADOR',
    sub: 'Firma técnica de liquidación',
    chartId: 'chartColT',
    badgeId: 'badgeColT',
    color: '#4f46e5',
    entityKey: 'liquidador'
  },
  {
    col: 'V',
    field: 'col_v_envio_acta_gis',
    legacyField: 'fecha_envio_acta_gis',
    titulo: 'FECHA ENVIO DE ACTA GIS (A CONTRATA)',
    responsable: 'LIQUIDADOR',
    sub: 'Notificación de Acta GIS a la contrata',
    chartId: 'chartColV',
    badgeId: 'badgeColV',
    color: '#d97706',
    entityKey: 'liquidador'
  },
  {
    col: 'W',
    field: 'col_w_nro_ficha_resumen',
    legacyField: 'nro_ficha_resumen',
    titulo: 'NRO, FICHA RESUMEN',
    responsable: 'LIQUIDADOR',
    sub: 'Asignación y registro de código oficial',
    chartId: 'chartColW',
    badgeId: 'badgeColW',
    color: '#0d9488',
    isCode: true,
    entityKey: 'liquidador'
  },
  {
    col: 'X',
    field: 'col_x_carga_fr_acta_gis',
    legacyField: 'fecha_firma_acta_gis',
    titulo: 'FECHA DE CARGA FICHA RESUMEN Y ACTA GIS',
    responsable: 'LIQUIDADOR',
    sub: 'Publicación de Acta GIS consolidada',
    chartId: 'chartColX',
    badgeId: 'badgeColX',
    color: '#7c3aed',
    entityKey: 'liquidador'
  },
  {
    col: 'Y',
    field: 'col_y_obs_ficha_resumen',
    legacyField: 'fecha_obs_ficha_resumen',
    titulo: 'FECHA OBS DE FICHA RESUMEN',
    responsable: 'LIQUIDADOR',
    sub: 'Revisión y control de Ficha Resumen',
    chartId: 'chartColY',
    badgeId: 'badgeColY',
    color: '#ea580c',
    entityKey: 'liquidador'
  },
  {
    col: 'AA',
    field: 'col_aa_envio_acta_fr_control',
    legacyField: 'fecha_envio_control_adm',
    titulo: 'FECHA DE ENVIO DE ACTA Y FR CONTROL ADM',
    responsable: 'LIQUIDADOR',
    sub: 'Envío formal a Control Administrativo para emisión de RQ',
    chartId: 'chartColAA',
    badgeId: 'badgeColAA',
    color: '#005b0f',
    entityKey: 'liquidador'
  }
];

// TODAS LAS COLUMNAS DE FECHAS DE SHAREPOINT (HOJA PREDIOS: COL D + COLS Q, R, S, T, U, V, X, Y, Z, AA)
const COLUMNAS_FECHAS_SHAREPOINT = [
  { col: 'Q', field: 'col_q_carga_entregables', label: 'Q: Carga Entregables', shortLabel: 'Q: Carga Entreg.', titulo: 'FECHA DE CARGA DE ENTREGABLES', responsable: 'CONTRATA', color: '#16a34a' },
  { col: 'R', field: 'col_r_observacion1', label: 'R: Observación 1', shortLabel: 'R: Obs 1', titulo: 'FECHA DE OBSERVACION1', responsable: 'LIQUIDADOR', color: '#dc2626' },
  { col: 'S', field: 'col_s_subsanacion1', label: 'S: Subsanación 1', shortLabel: 'S: Subsanación 1', titulo: 'FECHA DE SUBSANACION1', responsable: 'CONTRATA', color: '#15803d' },
  { col: 'T', field: 'col_t_firma_liquidador', label: 'T: Firma Liquidador', shortLabel: 'T: Firma Liq.', titulo: 'FECHA FIRMA DE LIQUIDADOR', responsable: 'LIQUIDADOR', color: '#4f46e5' },
  { col: 'U', field: 'col_u_firma_supervisor', label: 'U: Firma Supervisor', shortLabel: 'U: Firma Sup.', titulo: 'FECHA FIRMA SUPERVISOR', responsable: 'SUPERVISOR', color: '#0284c7' },
  { col: 'V', field: 'col_v_envio_acta_gis', label: 'V: Envío Acta GIS', shortLabel: 'V: Envío GIS', titulo: 'FECHA ENVIO DE ACTA GIS (A CONTRATA)', responsable: 'LIQUIDADOR', color: '#d97706' },
  { col: 'X', field: 'col_x_carga_fr_acta_gis', label: 'X: Carga FR y Acta GIS', shortLabel: 'X: Carga FR/GIS', titulo: 'FECHA DE CARGA FICHA RESUMEN Y ACTA GIS', responsable: 'LIQUIDADOR', color: '#7c3aed' },
  { col: 'Y', field: 'col_y_obs_ficha_resumen', label: 'Y: Obs Ficha Resumen', shortLabel: 'Y: Obs FR', titulo: 'FECHA OBS DE FICHA RESUMEN', responsable: 'LIQUIDADOR', color: '#ea580c' },
  { col: 'Z', field: 'col_z_sub_ficha_resumen', label: 'Z: Sub Ficha Resumen', shortLabel: 'Z: Sub FR', titulo: 'FECHA DE SUB FICHA RESUMEN', responsable: 'SUPERVISOR', color: '#0369a1' },
  { col: 'AA', field: 'col_aa_envio_acta_fr_control', label: 'AA: Envío Acta/FR Control Adm', shortLabel: 'AA: Ctrl Adm', titulo: 'FECHA DE ENVIO DE ACTA Y FR CONTROL ADM', responsable: 'LIQUIDADOR', color: '#005b0f' },
  { col: 'D', field: 'fecha_habilitacion', label: 'D: Fecha Habilitación', shortLabel: 'D: Habilitación', titulo: 'FECHA HABILITACION', responsable: 'CAMPO', color: '#0f766e' }
];

const CONTRATA_COLORS = {
  'B&H INPROSOL': '#38bdf8',
  'CRUZOLI': '#34d399',
  'DATANTENNA': '#a78bfa',
  'EJAS': '#4ade80',
  'F&S QUIROZ': '#fbbf24',
  'H&M': '#fb7185',
  'INETEL': '#22d3ee',
  'JOV': '#818cf8',
  'OLMA': '#a3e635',
  'SGM': '#e879f9',
  'SLIC': '#22c55e',
  'SODEXTEL': '#fb923c',
  'YOFC': '#60a5fa'
};

const SUP_COLORS = {
  'JORDAN R.': '#34d399',
  'JOSE C.': '#38bdf8',
  'LUIS P.': '#4ade80',
  'MICHEL T.': '#a78bfa',
  'DANY KEVIN MOSCO': '#fb923c',
  'JOTA RAMOS': '#fb7185',
  'MANUEL I.': '#fbbf24',
  'SUPERVISOR': '#94a3b8'
};

const LIQ_COLORS = {
  'CHRISTIAN A.': '#4ade80',
  'LUIS P.': '#22c55e',
  'IDEL R.': '#38bdf8',
  'JUAN A.': '#818cf8',
  'YVONE L.': '#c084fc',
  'MANUEL I.': '#fbbf24',
  'JORDAN R.': '#2dd4bf',
  'YULESKA S.': '#fb7185',
  'ERNESTO P.': '#22d3ee',
  'DANY M.': '#cbd5e1',
  'SIN ASIGNAR': '#94a3b8'
};

const LiquidacionesApp = {
  // Estado Global
  predios: [],
  filteredPredios: [],
  biFilteredPredios: [],
  liqFilteredPredios: [],
  chartInstances: {},
  selectedContrata: 'SLIC',
  selectedPhase: '',
  currentTab: 'tab-bi-gerencial',
  currentScoreboardRole: 'LIQUIDADOR',
  currentChartRoleFilter: 'ALL',
  highlightedLiquidador: null,
  pivotSortKey: 'PCT_AVANCE',
  currentTheme: 'dark',
  
  // Conexión en Línea
  dirHandle: null,
  syncIntervalId: null,
  syncIntervalSeconds: 30,
  isLiveConnected: false,

  getThemeTokens() {
    const isLight = this.currentTheme === 'light';
    return {
      isLight,
      gridColor: isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.06)',
      gridSubtle: isLight ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.04)',
      axisBorder: isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.08)',
      tickColor: isLight ? '#475569' : '#8ba393',
      legendColor: isLight ? '#334155' : '#9ab3a2',
      yTitleBrand: isLight ? '#005B0F' : '#4ade80',
      tooltipBg: isLight ? 'rgba(255, 255, 255, 0.97)' : 'rgba(6, 13, 8, 0.95)',
      tooltipTitle: isLight ? '#0f172a' : '#f0f7f2',
      tooltipBody: isLight ? '#334155' : '#cfe3d5',
      tooltipBorder: isLight ? 'rgba(0, 91, 15, 0.25)' : 'rgba(74, 222, 128, 0.28)',
      pointBg: isLight ? '#ffffff' : '#0a140d',
      labelStroke: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(5, 11, 7, 0.92)',
      tagText: isLight ? '#ffffff' : '#041207',
      emptyBar: isLight ? '#e2e8f0' : 'rgba(148,163,184,0.25)'
    };
  },

  initTheme() {
    let saved = 'dark';
    try {
      const stored = localStorage.getItem('winet_liquidaciones_theme');
      if (stored === 'light' || stored === 'dark') saved = stored;
    } catch (e) {}
    this.setTheme(saved, true);
  },

  setTheme(themeName, skipRerender = false) {
    const mode = themeName === 'light' ? 'light' : 'dark';
    this.currentTheme = mode;
    document.documentElement.setAttribute('data-theme', mode);
    try {
      localStorage.setItem('winet_liquidaciones_theme', mode);
    } catch (e) {}

    // Cambiar logo del header según el fondo (blanco en modo oscuro, verde en modo claro)
    const logoEl = document.getElementById('winetBrandLogo');
    if (logoEl) {
      logoEl.src = mode === 'light' ? 'assets/winet_logo_verde.png' : 'assets/winet_logo_blanco.png';
    }

    // Marcar opción activa en el popover de Configuración
    document.querySelectorAll('[data-theme-opt]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-opt') === mode);
    });

    this.closeSettingsMenu();

    if (!skipRerender && this.predios && this.predios.length > 0) {
      this.renderBIDashboard();
      this.renderContrataLiquidadorMatrix();
      this.renderContractorSheet();
      this.renderBarrido();
      this.renderLiquidadoresDashboard();
    }
  },

  toggleSettingsMenu(evt) {
    if (evt) evt.stopPropagation();
    const pop = document.getElementById('settingsPopover');
    const btn = document.getElementById('btnSettingsMenu');
    if (!pop || !btn) return;
    const willOpen = !pop.classList.contains('show');
    pop.classList.toggle('show', willOpen);
    btn.classList.toggle('open', willOpen);
  },

  closeSettingsMenu() {
    const pop = document.getElementById('settingsPopover');
    const btn = document.getElementById('btnSettingsMenu');
    if (pop) pop.classList.remove('show');
    if (btn) btn.classList.remove('open');
  },

  init() {
    console.log('Iniciando Sistema WINET con BI Gerencial y Seguimiento por Contratista...');
    this.initTheme();
    
    if (typeof REAL_PREDIOS_DATA !== 'undefined' && Array.isArray(REAL_PREDIOS_DATA) && REAL_PREDIOS_DATA.length > 0) {
      this.predios = JSON.parse(JSON.stringify(REAL_PREDIOS_DATA));
      console.log(`[WINET] Cargados ${this.predios.length} predios reales desde SharePoint OneDrive.`);
    } else if (typeof SAMPLE_PREDIOS_FULL !== 'undefined' && Array.isArray(SAMPLE_PREDIOS_FULL)) {
      this.predios = JSON.parse(JSON.stringify(SAMPLE_PREDIOS_FULL));
    } else {
      this.predios = [];
    }

    // Normalizar Fases, Responsables y Fechas según la Matriz Oficial
    this.normalizeWorkflowData();

    this.filteredPredios = [...this.predios];
    this.biFilteredPredios = [...this.predios];
    this.liqFilteredPredios = [...this.predios];
    
    this.setupEventListeners();
    this.populateSlicers();
    this.renderContractorPills();
    this.renderContrataLiquidadorMatrix();
    this.recalculateAll();
    this.renderBIDashboard();
    this.applyLiqSlicers();

    // Auto-refresco silencioso en navegador cada 5 minutos para tomar cambios de la tarea programada de 30 min
    this.lastLoadedSyncIso = (typeof window.REAL_DATA_SYNC_META !== 'undefined' && window.REAL_DATA_SYNC_META?.isoTimestamp) ? window.REAL_DATA_SYNC_META.isoTimestamp : '';
    this.renderScheduledSyncStatusBanner();
    this.startScheduledBrowserAutoRefresh();
  },

  getTodayIso() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  },

  getLatestAvanceDateLabel() {
    const todayIso = this.getTodayIso();
    let maxIso = '';
    for (const p of this.predios) {
      for (const c of COLUMNAS_AVANCE) {
        if (c.isCode) continue;
        const val = String(p[c.field] || (c.legacyField ? p[c.legacyField] : '') || '').trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(val) && val <= todayIso && val > maxIso) maxIso = val;
      }
    }
    if (!maxIso) return '';
    const [y, m, d] = maxIso.split('-');
    return `${d}/${m}/${y}`;
  },

  renderScheduledSyncStatusBanner() {
    const meta = (typeof window.REAL_DATA_SYNC_META !== 'undefined') ? window.REAL_DATA_SYNC_META : null;
    const banner = document.getElementById('liveSyncBanner');
    const liveBadge = document.getElementById('liveSyncBadge');
    const toggleBtn = document.getElementById('btnToggleAutoSync');
    if (banner) banner.style.display = 'flex';
    const isOn = this.autoSyncEnabled !== false;
    if (toggleBtn) {
      toggleBtn.innerHTML = isOn
        ? `<i class="fa fa-bolt" style="color:#22c55e;"></i> Auto-Sync (30s): ON`
        : `<i class="fa fa-pause" style="color:#fbbf24;"></i> Auto-Sync: PAUSADO`;
    }
    if (liveBadge) {
      const latestDate = this.getLatestAvanceDateLabel();
      const dateNote = latestDate ? ` &bull; Avance al: <strong style="color:var(--tx-brand);">${latestDate}</strong>` : '';
      const syncStamp = (meta && meta.timestamp) ? meta.timestamp : new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const statusDot = isOn
        ? `<span style="color:#22c55e;">●</span> <strong>AUTO-SYNC EN VIVO (30s):</strong>`
        : `<span style="color:#fbbf24;">●</span> <strong>AUTO-SYNC PAUSADO:</strong>`;
      liveBadge.innerHTML = `${statusDot} ${this.predios.length.toLocaleString('es-PE')} predios (13 Contratas) &bull; Últ. sincronización: <strong>${syncStamp}</strong>${dateNote}`;
    }
  },

  toggleAutoLiveSync() {
    this.autoSyncEnabled = this.autoSyncEnabled === false;
    if (this.autoSyncEnabled) {
      this.startScheduledBrowserAutoRefresh();
      this.checkForScheduledDataUpdate(true);
    } else if (this.browserAutoRefreshId) {
      clearInterval(this.browserAutoRefreshId);
      this.browserAutoRefreshId = null;
    }
    this.renderScheduledSyncStatusBanner();
  },

  async checkForScheduledDataUpdate(forceNow = false) {
    if (this.autoSyncEnabled === false && !forceNow) return;
    if (this._autoCheckInFlight) return;
    const now = Date.now();
    if (!forceNow && this._lastAutoCheckMs && (now - this._lastAutoCheckMs) < 15000) return;
    this._lastAutoCheckMs = now;
    this._autoCheckInFlight = true;

    try {
      // 1. Consultar estado del servicio local de SharePoint (Puerto 8765)
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 4000);
        const stResp = await fetch(`http://localhost:8765/status?t=${Date.now()}`, { signal: ctrl.signal });
        clearTimeout(tid);
        if (stResp.ok) {
          const st = await stResp.json();
          // Si han pasado > 90s desde la última sincronización y el servicio está libre, disparar sync silencioso
          const lastIsoTime = st.isoTimestamp ? Date.parse(st.isoTimestamp) : 0;
          if (!st.syncInProgress && (!lastIsoTime || (Date.now() - lastIsoTime) > 90000)) {
            fetch(`http://localhost:8765/sync?t=${Date.now()}`).catch(() => {});
          }
        }
      } catch (e) {
        // Servicio local no responde; igual recargamos real_data.js por si fue actualizado por script/tarea
      }

      // 2. Recargar real_data.js sin caché y aplicar solo si cambió la marca de tiempo o el total
      const prevIso = this.lastLoadedSyncIso;
      const prevCount = this.predios.length;
      const loaded = await this.reloadRealDataScript();
      if (loaded && typeof window.REAL_PREDIOS_DATA !== 'undefined' && Array.isArray(window.REAL_PREDIOS_DATA) && window.REAL_PREDIOS_DATA.length > 0) {
        const newIso = window.REAL_DATA_SYNC_META?.isoTimestamp || '';
        const newCount = window.REAL_PREDIOS_DATA.length;
        if (!prevIso || newIso !== prevIso || newCount !== prevCount) {
          this.lastLoadedSyncIso = newIso;
          this.predios = JSON.parse(JSON.stringify(window.REAL_PREDIOS_DATA));
          this.normalizeWorkflowData();
          this.recalculateAll();
          this.populateSlicers();
          this.renderContractorPills();
          this.renderContrataLiquidadorMatrix();
          this.applyBISlicers();
          this.renderContractorSheet();
          this.applyLiqSlicers();
          this.renderScheduledSyncStatusBanner();
        }
      }
    } catch (e) {
      console.warn('Error en auto-refresco de navegador:', e);
    } finally {
      this._autoCheckInFlight = false;
    }
  },

  startScheduledBrowserAutoRefresh() {
    this.autoSyncEnabled = true;
    if (this.browserAutoRefreshId) clearInterval(this.browserAutoRefreshId);
    // Comprobar actualizaciones constantes cada 30 segundos
    this.browserAutoRefreshId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.checkForScheduledDataUpdate(false);
      }
    }, 30 * 1000);
    if (!this._visibilityAutoRefreshBound) {
      this._visibilityAutoRefreshBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this.checkForScheduledDataUpdate(true);
      });
      window.addEventListener('focus', () => this.checkForScheduledDataUpdate(false));
    }
  },

  normalizeDateValue(val) {
    if (val === undefined || val === null) return '';
    if (val instanceof Date && !isNaN(val.getTime())) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (typeof val === 'number' && val > 30000 && val < 60000) {
      const base = new Date(1899, 11, 30);
      const target = new Date(base.getTime() + Math.floor(val) * 86400000);
      return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
    }
    const s = String(val).trim();
    if (!s || s === '-' || s === '0' || /^(F\.?I\.?|N\.?A\.?|N\/A|S\/F|PENDIENTE|SIN FECHA|NO APLICA)$/i.test(s)) {
      return '';
    }
    if (/^\d{5}(\.\d+)?$/.test(s)) {
      const num = parseFloat(s);
      if (num > 30000 && num < 60000) {
        const base = new Date(1899, 11, 30);
        const target = new Date(base.getTime() + Math.floor(num) * 86400000);
        return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
      }
    }
    const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      const y = parseInt(isoMatch[1], 10);
      const m = parseInt(isoMatch[2], 10);
      let d = parseInt(isoMatch[3], 10);
      const maxD = new Date(y, m, 0).getDate();
      if (d > maxD) d = maxD;
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    const dmyMatch = s.match(/^(\d{1,2})[\/\-\.&](\d{1,2})[\/\-\.&7]?(\d{2,4})$/);
    if (dmyMatch) {
      let d = parseInt(dmyMatch[1], 10);
      let m = parseInt(dmyMatch[2], 10);
      let y = parseInt(dmyMatch[3], 10);
      if (y < 100) y += 2000;
      if (m > 12 && d <= 12) { const tmp = d; d = m; m = tmp; }
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 2020 && y <= 2030) {
        const maxD = new Date(y, m, 0).getDate();
        if (d > maxD) d = maxD;
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }
    return '';
  },

  normalizeMonthName(rawVal, fallbackIsoDate) {
    const s = String(rawVal || '').trim().toLowerCase();
    const fb = String(fallbackIsoDate || '').trim();
    // Si la fecha de habilitación (Col D) es de Octubre (2026-10) y en Col L se arrastró "Setiembre" (como en EJAS filas 639-725), corresponde a Octubre
    if (/^2026-10-\d{2}$/.test(fb) && (s.startsWith('sep') || s.startsWith('set') || !s)) {
      return 'octubre';
    }
    if (s) {
      if (s.startsWith('ene')) return 'enero';
      if (s.startsWith('feb')) return 'febrero';
      if (s.startsWith('mar')) return 'marzo';
      if (s.startsWith('abr')) return 'abril';
      if (s.startsWith('may')) return 'mayo';
      if (s.startsWith('jun')) return 'junio';
      if (s.startsWith('jul')) return 'julio';
      if (s.startsWith('ago')) return 'agosto';
      if (s.startsWith('sep') || s.startsWith('set')) return 'septiembre';
      if (s.startsWith('oct')) return 'octubre';
      if (s.startsWith('nov')) return 'noviembre';
      if (s.startsWith('dic')) return 'diciembre';
    }
    const iso = this.normalizeDateValue(rawVal) || fb || '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      const mIdx = parseInt(iso.split('-')[1], 10);
      const months = ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
      if (mIdx >= 1 && mIdx <= 12) return months[mIdx];
    }
    return s || '2026';
  },

  normalizeWorkflowData() {
    this.predios.forEach((p, idx) => {
      // Normalizar Col D (Fecha Habilitación) y Columnas Q a AA en formato YYYY-MM-DD
      p.fecha_habilitacion = this.normalizeDateValue(p.fecha_habilitacion);

      // Normalizar Mes de Liquidación desde la Columna L (y corregir Octubre cuando se arrastró Setiembre en filas de Octubre como en EJAS)
      if (!p.mes_liquidacion_raw && p.mes_liquidacion) {
        p.mes_liquidacion_raw = String(p.mes_liquidacion).trim().toUpperCase();
      }
      p.mes_liquidacion = this.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion);
      if (p.mes_liquidacion === 'octubre' && /^SE(P|T)/i.test(p.mes_liquidacion_raw || '')) {
        p.mes_liquidacion_raw = 'OCTUBRE';
      }

      if (!p.archivo_excel) {
        p.archivo_excel = `LIQUIDACION ${p.contrata || 'WINET'} 2026.xlsx`;
      }
      p._uid = `${p.contrata || 'C'}__${p.fila_excel || idx}__${p.id}`;

      p.col_q_carga_entregables = this.normalizeDateValue(p.col_q_carga_entregables || p.fecha_carga_entregables || '');
      p.fecha_carga_entregables = p.col_q_carga_entregables;

      p.col_r_observacion1 = this.normalizeDateValue(p.col_r_observacion1 || p.fecha_observado || '');
      p.fecha_observado = p.col_r_observacion1;

      p.col_s_subsanacion1 = this.normalizeDateValue(p.col_s_subsanacion1 || p.fecha_subsanacion || '');
      p.fecha_subsanacion = p.col_s_subsanacion1;

      p.col_t_firma_liquidador = this.normalizeDateValue(p.col_t_firma_liquidador || p.fecha_firma_liquidador || '');
      p.fecha_firma_liquidador = p.col_t_firma_liquidador;

      p.col_u_firma_supervisor = this.normalizeDateValue(p.col_u_firma_supervisor || p.fecha_firma_supervisor || '');
      p.fecha_firma_supervisor = p.col_u_firma_supervisor;

      p.col_v_envio_acta_gis = this.normalizeDateValue(p.col_v_envio_acta_gis || p.fecha_envio_acta_gis || p.fecha_envio_rq || '');
      p.fecha_envio_acta_gis = p.col_v_envio_acta_gis;
      p.fecha_envio_rq = p.col_v_envio_acta_gis;

      const rawW = String(p.col_w_nro_ficha_resumen || p.nro_ficha_resumen || '').trim();
      p.col_w_nro_ficha_resumen = /^(F\.?I\.?|N\.?A\.?|N\/A|-|0)$/i.test(rawW) ? '' : rawW;
      p.nro_ficha_resumen = p.col_w_nro_ficha_resumen;

      p.col_x_carga_fr_acta_gis = this.normalizeDateValue(p.col_x_carga_fr_acta_gis || p.fecha_carga_fr_acta_gis || p.fecha_firma_acta_gis || '');
      p.fecha_firma_acta_gis = p.col_x_carga_fr_acta_gis;

      p.col_y_obs_ficha_resumen = this.normalizeDateValue(p.col_y_obs_ficha_resumen || p.fecha_obs_ficha_resumen || '');
      p.fecha_obs_ficha_resumen = p.col_y_obs_ficha_resumen;

      p.col_z_sub_ficha_resumen = this.normalizeDateValue(p.col_z_sub_ficha_resumen || p.fecha_sub_ficha_resumen || '');
      p.fecha_sub_ficha_resumen = p.col_z_sub_ficha_resumen;

      p.col_aa_envio_acta_fr_control = this.normalizeDateValue(p.col_aa_envio_acta_fr_control || p.fecha_envio_control_adm || '');
      p.fecha_envio_control_adm = p.col_aa_envio_acta_fr_control;

      const st = String(p.status || '').trim().toUpperCase();
      const match = OFFICIAL_STATUSES.find(o => o.status === st);
      if (match) {
        p.fase = match.fase;
        p.responsable = match.responsable;
      } else {
        if (st.includes('RQ')) { p.fase = 'CONTROL'; p.responsable = 'CONTROL'; }
        else if (st.includes('OBSERV')) { p.fase = 'REVISION FICHA'; p.responsable = 'CONTRATA'; }
        else if (st.includes('GIS') || st.includes('RESUMEN')) { p.fase = 'ACTA Y RESUMEN'; p.responsable = 'LIQUIDADOR'; }
        else if (st.includes('SUPERVISOR') || st.includes('FIRMA')) { p.fase = 'FIRMA DE FICHA'; p.responsable = 'SUPERVISOR'; }
        else if (st.includes('ENTREGABLE')) { p.fase = 'CARGA FICHA'; p.responsable = 'CONTRATA'; }
        else { p.fase = 'REVISION FICHA'; p.responsable = 'LIQUIDADOR'; }
      }
    });
  },

  setupEventListeners() {
    // Cerrar popover de Configuración al hacer clic fuera o presionar Escape
    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('settingsMenuWrap');
      if (wrap && !wrap.contains(e.target)) {
        this.closeSettingsMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeSettingsMenu();
    });

    // Tabs Navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabTarget = btn.getAttribute('data-target');
        this.switchTab(tabTarget);
      });
    });

    // Slicers de BI Gerencial
    const biContrata = document.getElementById('biSlicerContrata');
    if (biContrata) biContrata.addEventListener('change', () => this.applyBISlicers());

    const biFase = document.getElementById('biSlicerFase');
    if (biFase) biFase.addEventListener('change', () => this.applyBISlicers());

    const biStatus = document.getElementById('biSlicerStatus');
    if (biStatus) biStatus.addEventListener('change', () => this.applyBISlicers());

    const biResp = document.getElementById('biSlicerResponsable');
    if (biResp) biResp.addEventListener('change', () => this.applyBISlicers());

    const biLiq = document.getElementById('biSlicerLiquidador');
    if (biLiq) biLiq.addEventListener('change', () => this.applyBISlicers());

    const biSup = document.getElementById('biSlicerSupervisor');
    if (biSup) biSup.addEventListener('change', () => this.applyBISlicers());

    const biMes = document.getElementById('biSlicerMes');
    if (biMes) biMes.addEventListener('change', () => this.applyBISlicers());

    const btnResetBI = document.getElementById('btnResetBISlicers');
    if (btnResetBI) btnResetBI.addEventListener('click', () => this.resetBISlicers());

    // Filtros de Seguimiento por Contratista (Imagen 2)
    const visorSearch = document.getElementById('visorSearch');
    if (visorSearch) visorSearch.addEventListener('input', () => this.renderContractorSheet());

    const visorFase = document.getElementById('visorFase');
    if (visorFase) visorFase.addEventListener('change', (e) => {
      this.selectedPhase = e.target.value;
      this.updatePhaseCardHighlight();
      this.renderContractorSheet();
    });

    const visorStatus = document.getElementById('visorStatus');
    if (visorStatus) visorStatus.addEventListener('change', () => this.renderContractorSheet());

    const visorResp = document.getElementById('visorResponsable');
    if (visorResp) visorResp.addEventListener('change', () => this.renderContractorSheet());

    const visorLiq = document.getElementById('visorLiquidador');
    if (visorLiq) visorLiq.addEventListener('change', () => this.renderContractorSheet());

    const visorMes = document.getElementById('visorMes');
    if (visorMes) visorMes.addEventListener('change', () => this.renderContractorSheet());

    const btnResetVisor = document.getElementById('btnResetVisorFilters');
    if (btnResetVisor) btnResetVisor.addEventListener('click', () => this.resetVisorFilters());

    // Filtros de la Matriz Comparativa Contrata x Liquidador
    const compResp = document.getElementById('compMatrixResponsable');
    if (compResp) compResp.addEventListener('change', () => {
      this.syncCompMatrixStatusOptions();
      this.renderContrataLiquidadorMatrix();
    });

    const compFase = document.getElementById('compMatrixFase');
    if (compFase) compFase.addEventListener('change', () => {
      this.syncCompMatrixStatusOptions();
      this.renderContrataLiquidadorMatrix();
    });

    const compStatus = document.getElementById('compMatrixStatus');
    if (compStatus) compStatus.addEventListener('change', () => this.renderContrataLiquidadorMatrix());

    const compMes = document.getElementById('compMatrixMes');
    if (compMes) compMes.addEventListener('change', () => this.renderContrataLiquidadorMatrix());

    // Slicers de Seguimiento por Liquidador y Búsqueda de Fechas en Columnas de SharePoint
    const liqLiq = document.getElementById('liqSlicerLiquidador');
    if (liqLiq) liqLiq.addEventListener('change', () => this.applyLiqSlicers());

    const liqContrata = document.getElementById('liqSlicerContrata');
    if (liqContrata) liqContrata.addEventListener('change', () => this.applyLiqSlicers());

    const liqSupervisor = document.getElementById('liqSlicerSupervisor');
    if (liqSupervisor) liqSupervisor.addEventListener('change', () => this.applyLiqSlicers());

    const liqMes = document.getElementById('liqSlicerMes');
    if (liqMes) liqMes.addEventListener('change', () => this.applyLiqSlicers());

    const liqFecha = document.getElementById('liqSlicerFecha');
    const liqFechaSelect = document.getElementById('liqSlicerFechaSelect');
    const img3FechaInput = document.getElementById('img3FechaInput');
    const liqColumnaFecha = document.getElementById('liqSlicerColumnaFecha');

    const syncDateInputs = (val) => {
      if (liqFecha && liqFecha.value !== val) liqFecha.value = val;
      if (liqFechaSelect && liqFechaSelect.value !== val) liqFechaSelect.value = val;
      if (img3FechaInput && img3FechaInput.value !== val) img3FechaInput.value = val;
    };

    if (liqFecha) {
      liqFecha.addEventListener('change', () => {
        syncDateInputs(liqFecha.value || '');
        this.applyLiqSlicers();
      });
      liqFecha.addEventListener('input', () => {
        syncDateInputs(liqFecha.value || '');
        this.applyLiqSlicers();
      });
    }

    if (liqFechaSelect) {
      liqFechaSelect.addEventListener('change', () => {
        syncDateInputs(liqFechaSelect.value || '');
        this.applyLiqSlicers();
      });
    }

    if (img3FechaInput) {
      img3FechaInput.addEventListener('change', () => {
        syncDateInputs(img3FechaInput.value || '');
        this.applyLiqSlicers();
      });
      img3FechaInput.addEventListener('input', () => {
        syncDateInputs(img3FechaInput.value || '');
        this.applyLiqSlicers();
      });
    }

    if (liqColumnaFecha) {
      liqColumnaFecha.addEventListener('change', () => {
        this.populateSharePointDateSelect();
        this.applyLiqSlicers();
      });
    }

    const btnResetLiq = document.getElementById('btnResetLiqSlicers');
    if (btnResetLiq) btnResetLiq.addEventListener('click', () => this.resetLiqSlicers());

    // Dropzone Carga de Archivos
    this.setupDropzone();

    // Modal Close
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => this.closeDetailModal());

    const modalBackdrop = document.getElementById('modalBackdrop');
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) this.closeDetailModal();
      });
    }
  },

  switchTab(tabId) {
    this.currentTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    const activeBtn = document.querySelector(`.tab-btn[data-target="${tabId}"]`);
    const activeContent = document.getElementById(tabId);

    if (activeBtn) activeBtn.classList.add('active');
    if (activeContent) activeContent.classList.add('active');

    if (tabId === 'tab-bi-gerencial') this.renderBIDashboard();
    if (tabId === 'tab-visor-contratista') this.renderContractorSheet();
    if (tabId === 'tab-seguimiento-liquidador') this.renderLiquidadoresDashboard();
    if (tabId === 'tab-barrido') this.renderBarrido();
  },

  /* ==================== CONEXIÓN EN LÍNEA A SHAREPOINT ==================== */
  async vincularCarpetaSharePoint() {
    if (!('showDirectoryPicker' in window)) {
      alert('Su navegador no soporta la API de Acceso a Carpetas Locales. Use Google Chrome o Microsoft Edge.');
      return;
    }

    try {
      this.dirHandle = await window.showDirectoryPicker({
        id: 'sharepoint_liquidaciones_picker',
        mode: 'read',
        startIn: 'desktop'
      });

      this.isLiveConnected = true;
      this.updateLiveStatusUI(true, this.dirHandle.name);
      
      await this.scanLocalDirectoryHandle();

      if (this.syncIntervalId) clearInterval(this.syncIntervalId);
      this.syncIntervalId = setInterval(() => {
        this.scanLocalDirectoryHandle();
      }, this.syncIntervalSeconds * 1000);

    } catch (err) {
      if (err.name !== 'AbortError') {
        alert('Error al acceder a la carpeta: ' + err.message);
      }
    }
  },

  async scanLocalDirectoryHandle() {
    if (!this.dirHandle) return;

    try {
      const liveBadge = document.getElementById('liveSyncBadge');
      if (liveBadge) {
        liveBadge.innerHTML = `<i class="fa fa-spinner fa-spin"></i> Sincronizando en vivo: ${this.dirHandle.name}...`;
      }

      let countFiles = 0;
      let totalUpdated = 0;

      for await (const entry of this.dirHandle.values()) {
        if (entry.kind === 'file' && !entry.name.startsWith('~$') && (entry.name.endsWith('.xlsx') || entry.name.endsWith('.xls'))) {
          const file = await entry.getFile();
          const data = await this.readExcelWorkbook(file);
          if (data && data.length > 0) {
            countFiles++;
            totalUpdated += data.length;
            const bookContrata = data[0].contrata;
            this.predios = this.predios.filter(p => p.contrata !== bookContrata).concat(data);
          }
        } else if (entry.kind === 'directory') {
          for await (const subEntry of entry.values()) {
            if (subEntry.kind === 'file' && !subEntry.name.startsWith('~$') && (subEntry.name.endsWith('.xlsx') || subEntry.name.endsWith('.xls'))) {
              const file = await subEntry.getFile();
              const data = await this.readExcelWorkbook(file);
              if (data && data.length > 0) {
                countFiles++;
                totalUpdated += data.length;
                const bookContrata = data[0].contrata;
                this.predios = this.predios.filter(p => p.contrata !== bookContrata).concat(data);
              }
            }
          }
        }
      }

      this.normalizeWorkflowData();
      this.recalculateAll();
      this.populateSlicers();
      this.renderBIDashboard();
      this.renderContractorSheet();

      if (liveBadge) {
        const horaActual = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        liveBadge.innerHTML = `<span style="color:#22c55e;">●</span> EN LÍNEA: ${countFiles} libros activos (${totalUpdated} predios) &bull; Act: ${horaActual}`;
      }
    } catch (err) {
      console.warn('Error durante el barrido automático:', err);
    }
  },

  updateLiveStatusUI(connected, folderName) {
    const banner = document.getElementById('liveSyncBanner');
    const liveBadge = document.getElementById('liveSyncBadge');
    if (banner) banner.style.display = 'flex';
    if (liveBadge) {
      liveBadge.innerHTML = `<span style="color:#22c55e;">●</span> Conectado a carpeta: <strong>${folderName}</strong> (Auto-sync activo)`;
    }
  },

  reloadRealDataScript() {
    return new Promise((resolve) => {
      const oldScript = document.getElementById('dynamicRealDataScript');
      if (oldScript) oldScript.remove();

      const script = document.createElement('script');
      script.id = 'dynamicRealDataScript';
      script.src = `real_data.js?v=${Date.now()}`;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  },

  async sincronizarConSharePoint() {
    const btns = document.querySelectorAll('.sync-sp-btn');
    const originalHtmls = Array.from(btns).map(b => b.innerHTML);
    btns.forEach(b => {
      b.disabled = true;
      b.innerHTML = `<i class="fa fa-spinner fa-spin"></i> Sincronizando SharePoint...`;
    });

    const banner = document.getElementById('liveSyncBanner');
    const liveBadge = document.getElementById('liveSyncBadge');
    if (banner) banner.style.display = 'flex';
    if (liveBadge) {
      liveBadge.innerHTML = `<i class="fa fa-spinner fa-spin"></i> Sincronizando con los 13 libros Excel de SharePoint...`;
    }

    try {
      // 1. Intentar sincronización directa mediante servicio local de SharePoint (Puerto 8765)
      let serviceSynced = false;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);
        const resp = await fetch(`http://localhost:8765/sync?t=${Date.now()}`, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (resp.ok) {
          serviceSynced = true;
        }
      } catch (e) {
        // Servicio local no disponible, continuar con recarga de real_data.js / carpeta vinculada
      }

      // 2. Si el usuario ya vinculó carpeta en vivo, escanearla también
      if (this.dirHandle) {
        await this.scanLocalDirectoryHandle();
      }

      // 3. Recargar real_data.js actualizado en memoria sin perder filtros actuales
      const loaded = await this.reloadRealDataScript();
      if (loaded && typeof window.REAL_PREDIOS_DATA !== 'undefined' && Array.isArray(window.REAL_PREDIOS_DATA) && window.REAL_PREDIOS_DATA.length > 0) {
        this.predios = JSON.parse(JSON.stringify(window.REAL_PREDIOS_DATA));
        this.lastLoadedSyncIso = window.REAL_DATA_SYNC_META?.isoTimestamp || '';
      }

      // Normalizar y refrescar todas las vistas preservando la fecha y filtros seleccionados
      this.normalizeWorkflowData();
      this.recalculateAll();
      this.populateSlicers();
      this.renderContractorPills();
      this.renderContrataLiquidadorMatrix();
      this.applyBISlicers();
      this.renderContractorSheet();
      this.applyLiqSlicers();
      this.renderScheduledSyncStatusBanner();

      const horaActual = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const latestDate = this.getLatestAvanceDateLabel();
      if (liveBadge) {
        liveBadge.innerHTML = `<span style="color:#22c55e;font-weight:900;">&#10004;</span> <strong>SINCRONIZADO CON SHAREPOINT:</strong> ${this.predios.length.toLocaleString('es-PE')} predios (13 Contratas) &bull; Act: <strong>${horaActual}</strong>${latestDate ? ` &bull; Avance al: <strong style="color:var(--tx-brand);">${latestDate}</strong>` : ''}${serviceSynced ? ' (En vivo)' : ''}`;
      }
    } catch (err) {
      console.warn('Error sincronizando con SharePoint:', err);
      if (liveBadge) {
        liveBadge.innerHTML = `<span style="color:#dc2626;">&#10060;</span> Error al sincronizar: ${err.message}`;
      }
    } finally {
      btns.forEach((b, i) => {
        b.disabled = false;
        b.innerHTML = originalHtmls[i] || `<i class="fa fa-sync-alt"></i> Sincronizar con SharePoint`;
      });
    }
  },

  /* ==================== MÓDULO BI GERENCIAL ==================== */
  populateSlicers() {
    // Slicer Contratas
    const selContrata = document.getElementById('biSlicerContrata');
    if (selContrata) {
      const cur = selContrata.value;
      let html = '<option value="">-- Todas las Contratas (13) --</option>';
      CONTRATAS_OFICIALES.forEach(c => {
        html += `<option value="${c.nombre}" ${c.nombre === cur ? 'selected' : ''}>${c.nombre}</option>`;
      });
      selContrata.innerHTML = html;
    }

    // Slicer Supervisores
    const selSupervisor = document.getElementById('biSlicerSupervisor');
    if (selSupervisor) {
      const cur = selSupervisor.value;
      const supSet = new Set();
      this.predios.forEach(p => { if (p.supervisor) supSet.add(p.supervisor); });
      let html = '<option value="">-- Todos los Supervisores --</option>';
      Array.from(supSet).sort().forEach(s => {
        html += `<option value="${s}" ${s === cur ? 'selected' : ''}>${s}</option>`;
      });
      selSupervisor.innerHTML = html;
    }

    // Slicer Liquidadores (BI y Visor)
    const liqSet = new Set();
    this.predios.forEach(p => { if (p.liquidador) liqSet.add(p.liquidador); });
    const liqSorted = Array.from(liqSet).sort();

    const biLiq = document.getElementById('biSlicerLiquidador');
    if (biLiq) {
      const cur = biLiq.value;
      let html = '<option value="">-- Todos los Liquidadores --</option>';
      liqSorted.forEach(l => {
        html += `<option value="${l}" ${l === cur ? 'selected' : ''}>${l}</option>`;
      });
      biLiq.innerHTML = html;
    }

    const visorLiq = document.getElementById('visorLiquidador');
    if (visorLiq) {
      const cur = visorLiq.value;
      let html = '<option value="">-- Liquidador --</option>';
      liqSorted.forEach(l => {
        html += `<option value="${l}" ${l === cur ? 'selected' : ''}>${l}</option>`;
      });
      visorLiq.innerHTML = html;
    }

    // Slicers de Vista por Liquidador (Imagen 4)
    const liqSlicerLiq = document.getElementById('liqSlicerLiquidador');
    if (liqSlicerLiq) {
      const cur = liqSlicerLiq.value;
      let html = '<option value="">-- Todos los Liquidadores --</option>';
      liqSorted.forEach(l => {
        html += `<option value="${l}" ${l === cur ? 'selected' : ''}>${l}</option>`;
      });
      liqSlicerLiq.innerHTML = html;
    }

    const liqSlicerContrata = document.getElementById('liqSlicerContrata');
    if (liqSlicerContrata) {
      const cur = liqSlicerContrata.value;
      let html = '<option value="">-- Todas las Contratas --</option>';
      CONTRATAS_OFICIALES.forEach(c => {
        html += `<option value="${c.nombre}" ${c.nombre === cur ? 'selected' : ''}>${c.nombre}</option>`;
      });
      liqSlicerContrata.innerHTML = html;
    }

    const liqSlicerSup = document.getElementById('liqSlicerSupervisor');
    if (liqSlicerSup) {
      const cur = liqSlicerSup.value;
      const supSet = new Set();
      this.predios.forEach(p => { if (p.supervisor) supSet.add(p.supervisor); });
      let html = '<option value="">-- Todos los Supervisores --</option>';
      Array.from(supSet).sort().forEach(s => {
        html += `<option value="${s}" ${s === cur ? 'selected' : ''}>${s}</option>`;
      });
      liqSlicerSup.innerHTML = html;
    }

    this.populateSharePointDateSelect();
  },

  populateSharePointDateSelect() {
    const selFecha = document.getElementById('liqSlicerFechaSelect');
    if (!selFecha) return;

    const curVal = document.getElementById('liqSlicerFecha')?.value || selFecha.value || '';
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();
    const targetCols = colFiltro === 'ALL'
      ? COLUMNAS_FECHAS_SHAREPOINT
      : COLUMNAS_FECHAS_SHAREPOINT.filter(c => c.col === colFiltro);

    // Map date -> { prediosCount, cellsCount, colsSet }
    const dateMap = {};
    this.predios.forEach(p => {
      const matchedForPredio = new Set();
      targetCols.forEach(c => {
        const d = p[c.field];
        if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
          if (!dateMap[d]) dateMap[d] = { predios: 0, cells: 0, cols: new Set() };
          dateMap[d].cells++;
          dateMap[d].cols.add(c.col);
          matchedForPredio.add(d);
        }
      });
      matchedForPredio.forEach(d => {
        dateMap[d].predios++;
      });
    });

    const sortedDates = Object.keys(dateMap).sort((a, b) => b.localeCompare(a));
    const colLabelText = colFiltro === 'ALL' ? 'Todas las columnas de fechas (D, Q a AA)' : `Columna ${colFiltro}`;
    let html = `<option value="">-- Elegir fecha existente en SharePoint (${sortedDates.length} fechas en ${colLabelText}) --</option>`;

    sortedDates.forEach(iso => {
      const parts = iso.split('-');
      const dmy = `${parts[2]}/${parts[1]}/${parts[0]}`;
      const info = dateMap[iso];
      const colsList = Array.from(info.cols).join(', ');
      html += `<option value="${iso}" ${iso === curVal ? 'selected' : ''}>${dmy} — ${info.predios} predios / ${info.cells} celdas [Cols: ${colsList}]</option>`;
    });

    selFecha.innerHTML = html;
  },

  applyBISlicers() {
    const contrata = document.getElementById('biSlicerContrata')?.value || '';
    const fase = document.getElementById('biSlicerFase')?.value || '';
    const status = document.getElementById('biSlicerStatus')?.value || '';
    const resp = document.getElementById('biSlicerResponsable')?.value || '';
    const liquidador = document.getElementById('biSlicerLiquidador')?.value || '';
    const supervisor = document.getElementById('biSlicerSupervisor')?.value || '';
    const mes = document.getElementById('biSlicerMes')?.value || '';

    this.biFilteredPredios = this.predios.filter(p => {
      if (contrata && p.contrata !== contrata) return false;
      if (fase && String(p.fase || '').toUpperCase() !== fase.toUpperCase()) return false;
      if (status && String(p.status || '').toUpperCase() !== status.toUpperCase()) return false;
      if (resp && String(p.responsable || '').toUpperCase() !== resp.toUpperCase()) return false;
      if (liquidador && p.liquidador !== liquidador) return false;
      if (supervisor && p.supervisor !== supervisor) return false;
      if (mes && String(p.mes_liquidacion || '').toLowerCase() !== mes.toLowerCase()) return false;
      return true;
    });

    const countEl = document.getElementById('biFilterCount');
    if (countEl) countEl.textContent = `${this.biFilteredPredios.length} predios filtrados`;

    this.renderBIDashboard();
  },

  resetBISlicers() {
    if (document.getElementById('biSlicerContrata')) document.getElementById('biSlicerContrata').value = '';
    if (document.getElementById('biSlicerFase')) document.getElementById('biSlicerFase').value = '';
    if (document.getElementById('biSlicerStatus')) document.getElementById('biSlicerStatus').value = '';
    if (document.getElementById('biSlicerResponsable')) document.getElementById('biSlicerResponsable').value = '';
    if (document.getElementById('biSlicerLiquidador')) document.getElementById('biSlicerLiquidador').value = '';
    if (document.getElementById('biSlicerSupervisor')) document.getElementById('biSlicerSupervisor').value = '';
    if (document.getElementById('biSlicerMes')) document.getElementById('biSlicerMes').value = '';
    this.applyBISlicers();
  },

  quickFilterBIPhase(phaseName) {
    const sel = document.getElementById('biSlicerFase');
    if (!sel) return;
    sel.value = (sel.value === phaseName) ? '' : phaseName;
    this.applyBISlicers();
  },

  renderBIDashboard() {
    const list = this.biFilteredPredios;

    // Actualizar contador de predios filtrados en el Hero
    const countEl = document.getElementById('biFilterCount');
    if (countEl) countEl.textContent = `${list.length.toLocaleString('es-PE')} predios filtrados`;

    // 0. Actualizar KPIs superiores del Dashboard BI según los filtros activos
    this.renderKPIs(list);

    // 0.5. Renderizar Bento Command Center (Estilo Ejecutivo Obsidian WINET)
    this.renderHeroBento(list);

    // 1. Pipeline de 5 Etapas
    this.renderFlowPipeline(list);

    // 2. Matriz Oficial de Status & Responsable
    this.renderStatusMatrix(list);

    // 3. Avance Global por Fase
    this.renderPhaseProgress(list);

    // 4. Matriz General por Contratista y por Meses (Heatmap Pivot)
    this.renderContratasMesesPivot(list);

    // 5. Registro de Avance Diario y Actividad Reciente
    this.renderDailyMilestones(list);

    // 6. Tabla Drill-Down
    this.renderBIDrilldownTable(list);
  },

  renderHeroBento(list) {
    const k = this.kpis || this.calculateKPIs(list);
    const total = list.length || 0;
    const safeTotal = total || 1;

    // 1. Resaltar pastilla de fase activa en el Hero Center
    const activePhase = (document.getElementById('biSlicerFase')?.value || '').trim().toUpperCase();
    const pillMap = {
      'CONTROL': 'heroPillControl',
      'ACTA Y RESUMEN': 'heroPillActa',
      'FIRMA DE FICHA': 'heroPillFirma',
      'REVISION FICHA': 'heroPillRevision',
      'CARGA FICHA': 'heroPillCarga'
    };
    Object.entries(pillMap).forEach(([phaseKey, elId]) => {
      const el = document.getElementById(elId);
      if (el) el.classList.toggle('active-phase-pill', activePhase === phaseKey);
    });

    // 2. Chip de estado para Carga Lado Contrata
    const contrataChip = document.getElementById('biContrataRateChip');
    if (contrataChip) {
      const pctC = parseFloat(k.pctLadoContrata) || 0;
      if (pctC <= 25) {
        contrataChip.textContent = 'Óptimo';
        contrataChip.className = 'glass-status-chip chip-green';
      } else if (pctC <= 50) {
        contrataChip.textContent = 'Moderado';
        contrataChip.className = 'glass-status-chip';
      } else {
        contrataChip.textContent = 'Crítico';
        contrataChip.className = 'glass-status-chip';
        contrataChip.style.borderColor = 'rgba(251,113,133,0.45)';
        contrataChip.style.background = 'rgba(225,29,72,0.20)';
        contrataChip.style.color = '#fda4af';
      }
    }

    // 3. Dot-Matrix Equalizer (distribución por contratista)
    const dotMatrixEl = document.getElementById('biDotMatrix');
    if (dotMatrixEl) {
      const cCounts = CONTRATAS_OFICIALES.map(c => {
        const cnt = list.filter(p => (p.contrata === c.nombre || p.contrata === c.alias) && String(p.responsable || '').toUpperCase() === 'CONTRATA').length;
        return { nombre: c.nombre, cnt };
      });
      const maxCnt = Math.max(1, ...cCounts.map(x => x.cnt));
      const rowsPerCol = 8;
      dotMatrixEl.innerHTML = cCounts.map(item => {
        const lit = item.cnt > 0 ? Math.max(1, Math.round((item.cnt / maxCnt) * rowsPerCol)) : 0;
        let cells = '';
        for (let r = 0; r < rowsPerCol; r++) {
          let cls = 'dot-cell';
          if (r < lit) {
            cls += r >= 6 ? ' active-high' : (r >= 3 ? ' active-mid' : ' active-low');
          }
          cells += `<span class="${cls}"></span>`;
        }
        return `<div class="dot-col" title="${item.nombre}: ${item.cnt} lado contrata">${cells}</div>`;
      }).join('');
    }

    // 4. Semicircular Arc Gauge (Control RQ vs En Trámite vs Lado Contrata)
    const cntControl = k.enControl || 0;
    const cntContrata = k.ladoContrata || 0;
    const cntTramite = Math.max(0, total - cntControl - cntContrata);

    const pctControl = total > 0 ? (cntControl / safeTotal) * 100 : 0;
    const pctTramite = total > 0 ? (cntTramite / safeTotal) * 100 : 0;
    const pctContrata = total > 0 ? (cntContrata / safeTotal) * 100 : 0;

    const arcLen = 307.9; // pi * 98
    const lenControl = (pctControl / 100) * arcLen;
    const lenTramite = (pctTramite / 100) * arcLen;
    const lenContrata = (pctContrata / 100) * arcLen;

    const elArcControl = document.getElementById('biArcControl');
    const elArcTramite = document.getElementById('biArcTramite');
    const elArcContrata = document.getElementById('biArcContrata');

    if (elArcControl) {
      elArcControl.setAttribute('stroke-dasharray', `${lenControl.toFixed(1)} ${arcLen}`);
      elArcControl.setAttribute('stroke-dashoffset', '0');
    }
    if (elArcTramite) {
      elArcTramite.setAttribute('stroke-dasharray', `${lenTramite.toFixed(1)} ${arcLen}`);
      elArcTramite.setAttribute('stroke-dashoffset', `${(-lenControl).toFixed(1)}`);
    }
    if (elArcContrata) {
      elArcContrata.setAttribute('stroke-dasharray', `${lenContrata.toFixed(1)} ${arcLen}`);
      elArcContrata.setAttribute('stroke-dashoffset', `${(-(lenControl + lenTramite)).toFixed(1)}`);
    }

    const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    const setW = (id, p) => { const e = document.getElementById(id); if (e) e.style.width = `${Math.min(100, p)}%`; };

    setT('arcPctControl', `${Math.round(pctControl)}%`);
    setT('arcCntControl', cntControl.toLocaleString('es-PE'));
    setW('arcBarControl', pctControl);

    setT('arcPctTramite', `${Math.round(pctTramite)}%`);
    setT('arcCntTramite', cntTramite.toLocaleString('es-PE'));
    setW('arcBarTramite', pctTramite);

    setT('arcPctContrata', `${Math.round(pctContrata)}%`);
    setT('arcCntContrata', cntContrata.toLocaleString('es-PE'));
    setW('arcBarContrata', pctContrata);

    // 5. Mini 2x2 Operational Indicators
    const gisCount = list.filter(p => Boolean(p.fecha_firma_acta_gis)).length;
    const obsCount = list.filter(p => String(p.status || '').toUpperCase().includes('OBSERV')).length;
    const activeContratasCount = new Set(list.map(p => p.contrata).filter(c => c && !CONTRATAS_INACTIVAS.includes(c))).size;

    setT('kpiMiniGis', gisCount.toLocaleString('es-PE'));
    setT('kpiMiniGisPct', `${total > 0 ? ((gisCount / safeTotal) * 100).toFixed(1) : '0.0'}% cartera`);
    setT('kpiMiniObs', obsCount.toLocaleString('es-PE'));
    setT('kpiMiniObsPct', `${total > 0 ? ((obsCount / safeTotal) * 100).toFixed(1) : '0.0'}% observados`);
    setT('kpiMiniContratas', String(k.contratasCount));
    setT('kpiMiniContratasSub', `${activeContratasCount} activas en curso`);

    // 6. Execution Rate Segmented Vertical Tick Bar (30 ticks)
    const ticksEl = document.getElementById('kpiExecutionTicks');
    if (ticksEl) {
      const totalTicks = 30;
      const filledTicks = Math.round(((parseFloat(k.pctControl) || 0) / 100) * totalTicks);
      let ticksHtml = '';
      for (let i = 0; i < totalTicks; i++) {
        ticksHtml += `<div class="exec-tick ${i < filledTicks ? 'filled' : ''}"></div>`;
      }
      ticksEl.innerHTML = ticksHtml;
    }

    // 7. Details Dotted-Leader List (Right Card 1)
    const detailsEl = document.getElementById('biDetailsList');
    if (detailsEl) {
      let latestDate = '';
      list.forEach(p => {
        const d = p.fecha_envio_control_adm || p.fecha_firma_acta_gis || p.fecha_envio_rq || p.fecha_firma_supervisor || p.fecha_carga_entregables || '';
        if (d && d > latestDate) latestDate = d;
      });
      const latestDmy = /^\d{4}-\d{2}-\d{2}$/.test(latestDate)
        ? latestDate.split('-').reverse().join('/')
        : 'Actualizado';

      detailsEl.innerHTML = `
        <div class="details-leader-row">
          <span class="details-leader-key">Total Cartera</span>
          <span class="details-leader-dots"></span>
          <span class="details-leader-val">${total.toLocaleString('es-PE')} predios</span>
        </div>
        <div class="details-leader-row">
          <span class="details-leader-key">Derivados Control</span>
          <span class="details-leader-dots"></span>
          <span class="details-leader-val" style="color:var(--tx-brand);">${cntControl.toLocaleString('es-PE')} RQ</span>
        </div>
        <div class="details-leader-row">
          <span class="details-leader-key">Último Hito Reg.</span>
          <span class="details-leader-dots"></span>
          <span class="details-leader-val">${latestDmy}</span>
        </div>
        <div class="details-leader-row">
          <span class="details-leader-key">Fuente SharePoint</span>
          <span class="details-leader-dots"></span>
          <span class="details-leader-val" style="color:var(--tx-brand-soft);">13 Libros Excel</span>
        </div>
      `;
    }

    // 8. Top Contratistas Involucradas (Right Card 3 - clickable ↗ rows)
    const topListEl = document.getElementById('biTopContratasList');
    const topCountEl = document.getElementById('biTopContratasCount');
    if (topListEl) {
      const grouped = {};
      list.forEach(p => {
        const c = p.contrata || 'SIN ASIGNAR';
        if (!grouped[c]) grouped[c] = { nombre: c, total: 0, rq: 0, isInactive: CONTRATAS_INACTIVAS.includes(c) };
        grouped[c].total++;
        if (String(p.status || '').toUpperCase().includes('RQ') || p.fecha_firma_acta_gis) grouped[c].rq++;
      });
      const arr = Object.values(grouped).sort((a, b) => {
        if (a.isInactive !== b.isInactive) return a.isInactive ? 1 : -1;
        return b.total - a.total;
      });
      if (topCountEl) topCountEl.textContent = String(arr.length);

      topListEl.innerHTML = arr.map(item => {
        const pct = item.total > 0 ? Math.round((item.rq / item.total) * 100) : 0;
        const dotColor = CONTRATA_COLORS[item.nombre] || '#22c55e';
        return `
          <div class="entity-link-row" onclick="LiquidacionesApp.irAVisor('${item.nombre}')" title="Abrir hoja PREDIOS de ${item.nombre}">
            <div class="entity-link-left">
              <span style="width:7px;height:7px;border-radius:50%;background:${dotColor};flex-shrink:0;"></span>
              <span class="entity-link-name">${item.nombre}</span>
            </div>
            <div class="entity-link-right">
              <span>${item.total} <span style="color:var(--tx-brand);font-weight:600;">(${pct}%)</span></span>
              <i class="fa fa-arrow-up-right-from-square entity-link-arrow"></i>
            </div>
          </div>
        `;
      }).join('') || '<div style="font-size:0.74rem;color:var(--winet-text-muted);text-align:center;padding:12px;">Sin contratistas</div>';
    }

    // 9. Hero Monthly Stacked Bar Chart (Centerpiece)
    this.renderHeroStackedChart(list);
  },

  renderHeroStackedChart(list) {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('biHeroStackedChart');
    if (!canvas) return;

    if (this.chartInstances['biHeroStackedChart']) {
      this.chartInstances['biHeroStackedChart'].destroy();
    }

    const allMonths = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const shortLabels = {
      enero: 'Ene', febrero: 'Feb', marzo: 'Mar', abril: 'Abr', mayo: 'May', junio: 'Jun',
      julio: 'Jul', agosto: 'Ago', septiembre: 'Sep', octubre: 'Oct', noviembre: 'Nov', diciembre: 'Dic'
    };

    const activeMonths = allMonths.filter((m, idx) => idx < 10 || list.some(p => this.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion) === m));

    const buckets = {};
    activeMonths.forEach(m => {
      buckets[m] = { control: 0, acta: 0, firma: 0, revision: 0, carga: 0 };
    });

    list.forEach(p => {
      const m = this.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion);
      if (!buckets[m]) return;
      const f = String(p.fase || '').toUpperCase();
      if (f.includes('CONTROL')) buckets[m].control++;
      else if (f.includes('ACTA') || f.includes('RESUMEN')) buckets[m].acta++;
      else if (f.includes('FIRMA')) buckets[m].firma++;
      else if (f.includes('CARGA')) buckets[m].carga++;
      else buckets[m].revision++;
    });

    const t = this.getThemeTokens();
    const ctx = canvas.getContext('2d');
    const makeGrad = (topColor, botColor) => {
      const g = ctx.createLinearGradient(0, 0, 0, 360);
      g.addColorStop(0, topColor);
      g.addColorStop(1, botColor);
      return g;
    };

    const labels = activeMonths.map(m => shortLabels[m] || m);

    // Plugin para mostrar cantidad por segmento (cuando hay varias fases) y total encima de cada columna
    const heroBarValuesPlugin = {
      id: 'heroBarValues_biHeroStackedChart',
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        const datasets = chart.data.datasets || [];
        const labelCount = (chart.data.labels || []).length;
        ctx.save();

        for (let barIdx = 0; barIdx < labelCount; barIdx++) {
          let monthTotal = 0;
          let topY = Infinity;
          let centerX = null;
          let nonZeroSegs = 0;

          datasets.forEach((ds, dsIdx) => {
            const meta = chart.getDatasetMeta(dsIdx);
            if (!meta || meta.hidden) return;
            const val = Number(ds.data[barIdx] || 0);
            if (val <= 0) return;
            const bar = meta.data[barIdx];
            if (!bar) return;
            monthTotal += val;
            nonZeroSegs++;
            if (bar.y < topY) topY = bar.y;
            if (centerX === null) centerX = bar.x;
          });

          if (monthTotal <= 0 || centerX === null) continue;

          // Si hay más de una fase en la barra, mostrar el valor de cada segmento suficientemente alto
          if (nonZeroSegs > 1) {
            datasets.forEach((ds, dsIdx) => {
              const meta = chart.getDatasetMeta(dsIdx);
              if (!meta || meta.hidden) return;
              const val = Number(ds.data[barIdx] || 0);
              const bar = meta.data[barIdx];
              if (!bar || val <= 0) return;

              const segH = Math.abs(bar.base - bar.y);
              if (segH < 15) return;

              const segMidY = (bar.y + bar.base) / 2;
              ctx.font = '700 10px Inter, system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.lineWidth = 2.5;
              ctx.strokeStyle = t.isLight ? 'rgba(15, 23, 42, 0.55)' : 'rgba(5, 11, 7, 0.85)';
              ctx.strokeText(String(val), bar.x, segMidY);
              ctx.fillStyle = '#ffffff';
              ctx.fillText(String(val), bar.x, segMidY);
            });
          }

          // Mostrar el total de proyectos encima de cada barra/columna
          const totalLabelY = Math.max(12, topY - 7);
          ctx.font = '800 11.5px Inter, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.lineWidth = 3;
          ctx.strokeStyle = t.labelStroke;
          ctx.strokeText(String(monthTotal), centerX, totalLabelY);
          ctx.fillStyle = t.isLight ? '#0f172a' : '#f0f7f2';
          ctx.fillText(String(monthTotal), centerX, totalLabelY);
        }

        ctx.restore();
      }
    };

    this.chartInstances['biHeroStackedChart'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Control (RQ)',
            data: activeMonths.map(m => buckets[m].control),
            backgroundColor: t.isLight
              ? makeGrad('rgba(0, 91, 15, 0.92)', 'rgba(18, 135, 32, 0.78)')
              : makeGrad('rgba(34, 197, 94, 0.85)', 'rgba(0, 91, 15, 0.72)'),
            borderColor: t.isLight ? '#005B0F' : 'rgba(74, 222, 128, 0.65)',
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.64,
            categoryPercentage: 0.74,
            stack: 'heroStack'
          },
          {
            label: 'Acta y Resumen',
            data: activeMonths.map(m => buckets[m].acta),
            backgroundColor: t.isLight
              ? makeGrad('rgba(124, 58, 237, 0.85)', 'rgba(109, 40, 217, 0.65)')
              : makeGrad('rgba(167, 139, 250, 0.82)', 'rgba(109, 40, 217, 0.55)'),
            borderColor: t.isLight ? '#7c3aed' : 'rgba(196, 181, 253, 0.55)',
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.64,
            categoryPercentage: 0.74,
            stack: 'heroStack'
          },
          {
            label: 'Revisión Ficha',
            data: activeMonths.map(m => buckets[m].revision),
            backgroundColor: t.isLight
              ? makeGrad('rgba(2, 132, 199, 0.82)', 'rgba(3, 105, 161, 0.62)')
              : makeGrad('rgba(56, 189, 248, 0.62)', 'rgba(14, 116, 144, 0.45)'),
            borderColor: t.isLight ? '#0284c7' : 'rgba(125, 211, 252, 0.45)',
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.64,
            categoryPercentage: 0.74,
            stack: 'heroStack'
          },
          {
            label: 'Firma Ficha',
            data: activeMonths.map(m => buckets[m].firma),
            backgroundColor: t.isLight
              ? makeGrad('rgba(217, 119, 6, 0.88)', 'rgba(180, 83, 9, 0.68)')
              : makeGrad('rgba(212, 168, 83, 0.86)', 'rgba(161, 114, 34, 0.60)'),
            borderColor: t.isLight ? '#d97706' : 'rgba(253, 230, 138, 0.55)',
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.64,
            categoryPercentage: 0.74,
            stack: 'heroStack'
          },
          {
            label: 'Carga Ficha',
            data: activeMonths.map(m => buckets[m].carga),
            backgroundColor: t.isLight
              ? makeGrad('rgba(100, 116, 139, 0.72)', 'rgba(71, 85, 105, 0.50)')
              : makeGrad('rgba(148, 163, 184, 0.55)', 'rgba(71, 85, 105, 0.35)'),
            borderColor: t.isLight ? '#64748b' : 'rgba(203, 213, 225, 0.35)',
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.64,
            categoryPercentage: 0.74,
            stack: 'heroStack'
          }
        ]
      },
      plugins: [heroBarValuesPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 22 } },
        interaction: { mode: 'index', intersect: false },
        onClick: (evt, elements) => {
          if (elements && elements.length > 0) {
            const mKey = activeMonths[elements[0].index];
            const mesSel = document.getElementById('biSlicerMes');
            if (mesSel && mKey) {
              mesSel.value = (mesSel.value === mKey) ? '' : mKey;
              this.applyBISlicers();
            }
          }
        },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: t.legendColor,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 7,
              boxHeight: 7,
              padding: 16,
              font: { size: 11, family: 'Inter', weight: '500' }
            }
          },
          tooltip: {
            backgroundColor: t.tooltipBg,
            titleColor: t.tooltipTitle,
            bodyColor: t.tooltipBody,
            borderColor: t.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
            usePointStyle: true,
            callbacks: {
              title: (items) => {
                if (!items || !items.length) return '';
                const mName = activeMonths[items[0].dataIndex] || '';
                const sum = items.reduce((a, it) => a + (it.parsed.y || 0), 0);
                return `${mName.charAt(0).toUpperCase() + mName.slice(1)} 2026  •  ${sum} predios`;
              }
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            border: { color: t.axisBorder },
            ticks: { color: t.tickColor, font: { size: 11, family: 'Inter' } }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grace: '10%',
            grid: { color: t.gridColor },
            border: { display: false },
            ticks: { precision: 0, color: t.tickColor, font: { size: 10.5, family: 'Inter' } }
          }
        }
      }
    });
  },

  renderFlowPipeline(list) {
    let carga = 0, revision = 0, firma = 0, acta = 0, control = 0;

    list.forEach(p => {
      const f = String(p.fase || '').toUpperCase();
      if (f.includes('CARGA')) carga++;
      else if (f.includes('REVISION')) revision++;
      else if (f.includes('FIRMA')) firma++;
      else if (f.includes('ACTA') || f.includes('RESUMEN')) acta++;
      else if (f.includes('CONTROL')) control++;
      else revision++;
    });

    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v.toLocaleString('es-PE'); };
    setVal('flowCountCarga', carga);
    setVal('flowCountRevision', revision);
    setVal('flowCountFirma', firma);
    setVal('flowCountActa', acta);
    setVal('flowCountControl', control);

    // Sincronizar también tarjetas del Pipeline End-to-End inferior
    const mapAttr = { CARGA: carga, REVISION: revision, FIRMA: firma, ACTA: acta, CONTROL: control };
    Object.entries(mapAttr).forEach(([k, v]) => {
      document.querySelectorAll(`[data-flow-count="${k}"]`).forEach(el => {
        el.textContent = v.toLocaleString('es-PE');
      });
    });
  },

  renderStatusMatrix(list) {
    const tbody = document.getElementById('matrixStatusTableBody');
    if (!tbody) return;

    const total = list.length || 1;
    let html = '';

    OFFICIAL_STATUSES.forEach(item => {
      const prediosStatus = list.filter(p => String(p.status || '').toUpperCase() === item.status);
      const count = prediosStatus.length;
      const pct = ((count / total) * 100).toFixed(1);
      const monto = prediosStatus.reduce((acc, p) => acc + (p.monto_s || 3500), 0);

      let respBadgeClass = 'badge-contrata';
      if (item.responsable === 'LIQUIDADOR') respBadgeClass = 'badge-liquidador';
      else if (item.responsable === 'SUPERVISOR') respBadgeClass = 'badge-supervisor';
      else if (item.responsable === 'JEFATURA') respBadgeClass = 'badge-jefatura';
      else if (item.responsable === 'CONTROL') respBadgeClass = 'badge-control';

      html += `
        <tr>
          <td><strong style="color:var(--tx-brand);font-size:0.74rem;letter-spacing:0.3px;">${item.fase}</strong></td>
          <td>
            <i class="fa ${item.icon}" style="color:var(--tx-brand-soft);width:16px;margin-right:6px;"></i>
            <strong style="color:var(--tx-primary);">${item.status}</strong>
          </td>
          <td><span class="badge ${respBadgeClass}">${item.responsable}</span></td>
          <td style="text-align:center;"><strong style="font-size:0.88rem;color:var(--tx-primary);">${count}</strong></td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;">
              <div class="progress-bar-wrap" style="height:6px;flex:1;">
                <div class="progress-bar-fill" style="width:${pct}%;"></div>
              </div>
              <span style="font-size:0.7rem;font-weight:600;color:var(--tx-secondary);width:38px;text-align:right;">${pct}%</span>
            </div>
          </td>
          <td style="text-align:right;font-weight:600;color:var(--tx-brand);">
            S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  },

  renderPhaseProgress(list) {
    const container = document.getElementById('phaseProgressContainer') || document.getElementById('responsibleWorkloadContainer');
    if (!container) return;

    let cCarga = 0, cRevision = 0, cFirma = 0, cActa = 0, cControl = 0;
    list.forEach(p => {
      const f = String(p.fase || '').toUpperCase();
      if (f.includes('CARGA')) cCarga++;
      else if (f.includes('REVISION')) cRevision++;
      else if (f.includes('FIRMA')) cFirma++;
      else if (f.includes('ACTA') || f.includes('RESUMEN')) cActa++;
      else if (f.includes('CONTROL')) cControl++;
      else cRevision++;
    });

    const total = list.length || 1;
    const isLight = this.currentTheme === 'light';
    const stages = [
      { name: 'FASE 1: CARGA FICHA', desc: 'Entregables iniciales de obra pendientes por contrata', color: isLight ? '#64748b' : '#94a3b8', count: cCarga },
      { name: 'FASE 2: REVISIÓN FICHA', desc: 'Auditoría técnica en gabinete, observados y subsanaciones', color: isLight ? '#0284c7' : '#38bdf8', count: cRevision },
      { name: 'FASE 3: FIRMA DE FICHA', desc: 'Validaciones de campo y visación de supervisor/jefatura', color: isLight ? '#d97706' : '#d4a853', count: cFirma },
      { name: 'FASE 4: ACTA Y RESUMEN', desc: 'Generación de Acta GIS y Ficha Resumen de liquidación', color: isLight ? '#6d28d9' : '#a78bfa', count: cActa },
      { name: 'FASE 5: CONTROL', desc: 'Solicitud de RQ tramitada y pase a facturación conforme', color: isLight ? '#005B0F' : '#22c55e', count: cControl }
    ];

    let html = '';
    stages.forEach(st => {
      const pct = ((st.count / total) * 100).toFixed(1);
      html += `
        <div style="background:var(--surface-inset);border:1px solid var(--border-subtle);border-radius:10px;padding:11px 14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${st.color};"></span>
              <strong style="font-size:0.8rem;color:var(--tx-primary);">${st.name}</strong>
            </div>
            <strong style="font-size:1.05rem;font-weight:500;color:${st.color};">${st.count}</strong>
          </div>
          <div style="font-size:0.69rem;color:var(--winet-text-muted);margin-bottom:7px;">${st.desc}</div>
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="progress-bar-wrap" style="height:5px;flex:1;">
              <div class="progress-bar-fill" style="width:${pct}%;background:${st.color};"></div>
            </div>
            <span style="font-size:0.7rem;font-weight:600;color:var(--tx-secondary);">${pct}%</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  setPivotSortKey(key) {
    this.pivotSortKey = key || 'PCT_AVANCE';
    const sel = document.getElementById('pivotSortCriterionSelect');
    if (sel && sel.value !== this.pivotSortKey) {
      sel.value = this.pivotSortKey;
    }
    this.renderContratasMesesPivot(this.biFilteredPredios);
  },

  renderContratasMesesPivot(list) {
    const tbody = document.getElementById('contratistasMesesPivotBody');
    const thead = document.getElementById('contratistasMesesPivotHead');
    if (!tbody) return;

    const allYearMonths = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const activeMonths = allYearMonths.filter((m, idx) => idx < 10 || list.some(p => this.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion) === m));

    const slicerMesVal = (document.getElementById('biSlicerMes')?.value || '').trim().toLowerCase();
    const effectiveSortKey = (slicerMesVal && activeMonths.includes(slicerMesVal))
      ? slicerMesVal
      : (this.pivotSortKey || 'PCT_AVANCE');

    const selCriterion = document.getElementById('pivotSortCriterionSelect');
    if (selCriterion && selCriterion.value !== effectiveSortKey && Array.from(selCriterion.options).some(o => o.value === effectiveSortKey)) {
      selCriterion.value = effectiveSortKey;
    }

    if (thead) {
      const monthThs = activeMonths.map(m => {
        const isSortedMonth = effectiveSortKey === m;
        const label = m.charAt(0).toUpperCase() + m.slice(1);
        return `
          <th onclick="LiquidacionesApp.setPivotSortKey('${m}')"
              title="Haga clic para ordenar de mayor a menor avance en ${label}"
              style="cursor:pointer;user-select:none;${isSortedMonth ? 'background:rgba(0,91,15,0.65);color:#86efac;text-decoration:underline;' : ''}">
            ${label} ${isSortedMonth ? '&#9660;' : ''}
          </th>
        `;
      }).join('');

      const isTotalSorted = effectiveSortKey === 'TOTAL_CARTERA';
      const isPctSorted = effectiveSortKey === 'PCT_AVANCE';

      thead.innerHTML = `
        <tr>
          <th style="text-align:left;padding-left:14px;">Contratista</th>
          ${monthThs}
          <th onclick="LiquidacionesApp.setPivotSortKey('TOTAL_CARTERA')"
              title="Haga clic para ordenar de mayor a menor Total Cartera"
              style="background:#005B0F;color:#ffffff;cursor:pointer;user-select:none;">
            Total Cartera ${isTotalSorted ? '&#9660;' : ''}
          </th>
          <th onclick="LiquidacionesApp.setPivotSortKey('PCT_AVANCE')"
              title="Haga clic para ordenar de mayor a menor % Avance (RQ / GIS)"
              style="background:#128720;color:#ffffff;cursor:pointer;user-select:none;">
            % RQ / GIS ${isPctSorted ? '&#9660;' : ''}
          </th>
          <th style="text-align:right;padding-right:14px;">Monto Total</th>
        </tr>
      `;
    }

    const monthlyTotals = {};
    activeMonths.forEach(m => monthlyTotals[m] = { total: 0, rq: 0 });
    let globalTotal = 0;
    let globalRq = 0;
    let globalMonto = 0;

    const contractorRowsData = [];

    CONTRATAS_OFICIALES.forEach(c => {
      const cPredios = list.filter(p => p.contrata === c.nombre || p.contrata === c.alias);
      const cTotal = cPredios.length;
      if (cTotal === 0) return;

      const cRq = cPredios.filter(p => String(p.status || '').toUpperCase().includes('RQ') || p.fecha_firma_acta_gis).length;
      const cPctNum = (cRq / cTotal) * 100;
      const cPct = cPctNum.toFixed(0);
      const cMonto = cPredios.reduce((acc, p) => acc + (p.monto_s || 3500), 0);
      const isInactive = CONTRATAS_INACTIVAS.includes(c.nombre);

      globalTotal += cTotal;
      globalRq += cRq;
      globalMonto += cMonto;

      const byMonth = {};
      let sumMonthlyPct = 0;

      activeMonths.forEach(m => {
        const mPredios = cPredios.filter(p => this.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion) === m);
        const mCount = mPredios.length;
        const mRqCount = mPredios.filter(p => String(p.status || '').toUpperCase().includes('RQ') || p.fecha_firma_acta_gis).length;
        const mPctNum = mCount > 0 ? (mRqCount / mCount) * 100 : -1;

        monthlyTotals[m].total += mCount;
        monthlyTotals[m].rq += mRqCount;
        if (mPctNum > 0) sumMonthlyPct += mPctNum;

        byMonth[m] = {
          count: mCount,
          rqCount: mRqCount,
          pctNum: mPctNum,
          pctStr: mCount > 0 ? mPctNum.toFixed(0) : '0'
        };
      });

      contractorRowsData.push({
        contrataObj: c,
        nombre: c.nombre,
        color: CONTRATA_COLORS[c.nombre] || c.color,
        isInactive,
        cTotal,
        cRq,
        cPctNum,
        cPct,
        cMonto,
        sumMonthlyPct,
        byMonth
      });
    });

    const sortDescFn = (a, b) => {
      if (activeMonths.includes(effectiveSortKey)) {
        const ma = a.byMonth[effectiveSortKey] || { pctNum: -1, rqCount: 0, count: 0 };
        const mb = b.byMonth[effectiveSortKey] || { pctNum: -1, rqCount: 0, count: 0 };
        if (mb.pctNum !== ma.pctNum) return mb.pctNum - ma.pctNum;
        if (mb.rqCount !== ma.rqCount) return mb.rqCount - ma.rqCount;
        if (mb.count !== ma.count) return mb.count - ma.count;
      } else if (effectiveSortKey === 'TOTAL_CARTERA') {
        if (b.cTotal !== a.cTotal) return b.cTotal - a.cTotal;
      }
      if (Math.round(b.cPctNum) !== Math.round(a.cPctNum)) return b.cPctNum - a.cPctNum;
      if (b.sumMonthlyPct !== a.sumMonthlyPct) return b.sumMonthlyPct - a.sumMonthlyPct;
      if (b.cRq !== a.cRq) return b.cRq - a.cRq;
      return b.cTotal - a.cTotal;
    };

    const activeContratasRows = contractorRowsData.filter(r => !r.isInactive).sort(sortDescFn);
    const inactiveContratasRows = contractorRowsData.filter(r => r.isInactive).sort(sortDescFn);
    const orderedRows = [...activeContratasRows, ...inactiveContratasRows];

    let html = '';
    orderedRows.forEach(row => {
      const { nombre, color, isInactive, cTotal, cPctNum, cPct, cMonto, byMonth } = row;

      let rowCells = '';
      activeMonths.forEach(m => {
        const mInfo = byMonth[m];
        const isSortedMonth = effectiveSortKey === m;
        const cellBgStyle = isInactive
          ? 'background:var(--surface-inactive);'
          : (isSortedMonth ? 'background:var(--surface-green-tint);' : '');

        if (!mInfo || mInfo.count === 0) {
          rowCells += `<td style="${cellBgStyle}"><span class="cell-kpi-pill pill-zero">-</span></td>`;
        } else {
          let pillClass = 'pill-low';
          if (mInfo.pctNum >= 60) pillClass = 'pill-high';
          else if (mInfo.pctNum >= 30) pillClass = 'pill-mid';

          rowCells += `
            <td style="${cellBgStyle}" title="${nombre} (${m.toUpperCase()}): ${mInfo.count} predios (${mInfo.rqCount} con RQ/GIS)">
              <strong style="color:var(--tx-primary);">${mInfo.count}</strong><br>
              <span class="cell-kpi-pill ${pillClass}">${mInfo.pctStr}%</span>
            </td>
          `;
        }
      });

      let overallPill = 'pill-low';
      if (cPctNum >= 60) overallPill = 'pill-high';
      else if (cPctNum >= 30) overallPill = 'pill-mid';

      const trStyle = isInactive ? 'background:var(--surface-inactive);border-top:1px solid var(--border-subtle);' : '';
      const nameTdStyle = isInactive
        ? 'background:var(--surface-inactive-head);color:var(--tx-secondary);font-weight:700;border-right:1px solid var(--border-subtle);'
        : '';
      const nameContent = isInactive
        ? `<strong style="color:var(--tx-secondary);">${nombre}</strong>`
        : `<strong style="color:${this.currentTheme === 'light' ? '#005B0F' : color};">${nombre}</strong>`;

      html += `
        <tr style="${trStyle}">
          <td style="${nameTdStyle}" title="${isInactive ? 'Contrata con la que se dejó de trabajar (Inactiva)' : 'Contrata Activa'}">${nameContent}</td>
          ${rowCells}
          <td style="${isInactive ? 'background:var(--surface-inactive-head);' : ''}"><strong style="font-size:0.9rem;color:var(--tx-primary);">${cTotal}</strong></td>
          <td style="${isInactive ? 'background:var(--surface-inactive-head);' : ''}"><span class="cell-kpi-pill ${overallPill}" style="font-size:0.78rem;padding:3px 8px;">${cPct}%</span></td>
          <td style="text-align:right;font-weight:600;color:${isInactive ? 'var(--tx-muted)' : 'var(--tx-brand)'};padding-right:14px;${isInactive ? 'background:var(--surface-inactive-head);' : ''}">
            S/ ${cMonto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    });

    let totalCells = '';
    activeMonths.forEach(m => {
      const mt = monthlyTotals[m];
      const mPct = mt.total > 0 ? ((mt.rq / mt.total) * 100).toFixed(0) : 0;
      totalCells += `
        <td style="background:var(--surface-green-tint);font-weight:700;">
          <strong style="color:var(--tx-primary);">${mt.total}</strong><br>
          <span style="font-size:0.69rem;color:var(--tx-brand);">${mPct}%</span>
        </td>
      `;
    });

    const globalPct = globalTotal > 0 ? ((globalRq / globalTotal) * 100).toFixed(1) : 0;
    html += `
      <tr style="background:var(--surface-green-tint);border-top:2px solid var(--border-green);font-weight:700;">
        <td style="background:var(--surface-green-strong);color:var(--tx-primary);"><strong>TOTAL GENERAL</strong></td>
        ${totalCells}
        <td style="background:var(--surface-green-strong);color:var(--tx-primary);font-size:0.98rem;"><strong>${globalTotal}</strong></td>
        <td style="background:var(--surface-green-strong);color:var(--tx-brand);font-size:0.92rem;"><strong>${globalPct}%</strong></td>
        <td style="background:var(--surface-green-strong);text-align:right;color:var(--tx-brand);font-size:0.92rem;padding-right:14px;">
          <strong>S/ ${globalMonto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
        </td>
      </tr>
    `;

    tbody.innerHTML = html;
  },

  renderDailyMilestones(list) {
    const tbody = document.getElementById('dailyMilestonesTableBody');
    if (!tbody) return;

    const sorted = [...list].filter(p => p.fecha_firma_acta_gis || p.fecha_envio_rq || p.fecha_firma_supervisor || p.fecha_firma_liquidador || p.fecha_subsanacion || p.fecha_observado || p.fecha_carga_entregables || p.fecha_habilitacion);

    sorted.sort((a, b) => {
      const dateA = a.fecha_firma_acta_gis || a.fecha_envio_rq || a.fecha_firma_supervisor || a.fecha_firma_liquidador || a.fecha_subsanacion || a.fecha_observado || a.fecha_carga_entregables || a.fecha_habilitacion || '';
      const dateB = b.fecha_firma_acta_gis || b.fecha_envio_rq || b.fecha_firma_supervisor || b.fecha_firma_liquidador || b.fecha_subsanacion || b.fecha_observado || b.fecha_carga_entregables || b.fecha_habilitacion || '';
      return dateB.localeCompare(dateA);
    });

    let html = '';
    sorted.slice(0, 10).forEach(p => {
      const lastDate = p.fecha_firma_acta_gis || p.fecha_envio_rq || p.fecha_firma_supervisor || p.fecha_firma_liquidador || p.fecha_subsanacion || p.fecha_observado || p.fecha_carga_entregables || p.fecha_habilitacion || '-';

      let respBadgeClass = 'badge-contrata';
      if (p.responsable === 'LIQUIDADOR') respBadgeClass = 'badge-liquidador';
      else if (p.responsable === 'SUPERVISOR') respBadgeClass = 'badge-supervisor';
      else if (p.responsable === 'JEFATURA') respBadgeClass = 'badge-jefatura';
      else if (p.responsable === 'CONTROL') respBadgeClass = 'badge-control';

      html += `
        <tr onclick="LiquidacionesApp.openPipelineModal('${p.id}')" style="cursor:pointer;" title="Haga clic para ver trazabilidad">
          <td><strong style="color:var(--tx-brand);">#${p.id}</strong></td>
          <td><strong style="color:var(--tx-primary);">${p.proyecto}</strong></td>
          <td><strong style="color:var(--tx-secondary);">${p.contrata}</strong></td>
          <td style="text-align:center;"><span style="font-size:0.72rem;font-weight:600;color:var(--tx-secondary);">${p.fase}</span></td>
          <td style="text-align:center;"><span class="badge ${p.status === 'SOLICITUD DE RQ' ? 'badge-liquidado' : p.status.includes('OBSERV') ? 'badge-observado' : 'badge-subsanacion'}">${p.status}</span></td>
          <td style="text-align:center;"><span class="badge ${respBadgeClass}">${p.responsable}</span></td>
          <td>${p.liquidador || '-'}</td>
          <td style="text-align:center;font-weight:600;color:var(--tx-brand);">${lastDate}</td>
        </tr>
      `;
    });

    tbody.innerHTML = html || '<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--winet-text-muted);">Sin registros</td></tr>';
  },

  renderBIDrilldownTable(list) {
    const tableBody = document.getElementById('biTableBody');
    if (!tableBody) return;

    let html = '';
    list.slice(0, 15).forEach(p => {
      let respBadgeClass = 'badge-contrata';
      if (p.responsable === 'LIQUIDADOR') respBadgeClass = 'badge-liquidador';
      else if (p.responsable === 'SUPERVISOR') respBadgeClass = 'badge-supervisor';
      else if (p.responsable === 'JEFATURA') respBadgeClass = 'badge-jefatura';
      else if (p.responsable === 'CONTROL') respBadgeClass = 'badge-control';

      html += `
        <tr onclick="LiquidacionesApp.openPipelineModal('${p.id}')" style="cursor:pointer;" title="Haga clic para ver la trazabilidad">
          <td><strong style="color:var(--tx-brand);">#${p.id}</strong></td>
          <td><strong style="color:var(--tx-primary);">${p.proyecto}</strong></td>
          <td>${p.contrata}</td>
          <td style="text-align:center;"><span style="font-size:0.72rem;font-weight:600;color:var(--tx-secondary);">${p.fase}</span></td>
          <td style="text-align:center;"><span class="badge ${p.status === 'SOLICITUD DE RQ' ? 'badge-liquidado' : p.status.includes('OBSERV') ? 'badge-observado' : 'badge-subsanacion'}">${p.status}</span></td>
          <td style="text-align:center;"><span class="badge ${respBadgeClass}">${p.responsable}</span></td>
          <td>${p.supervisor || '-'}</td>
          <td style="text-align:center;">${p.fecha_carga_entregables || '-'}</td>
          <td style="text-align:center;">${p.fecha_envio_rq || '-'}</td>
          <td style="text-align:center;"><strong style="color:var(--tx-brand);">${p.nro_ficha_resumen || '-'}</strong></td>
        </tr>
      `;
    });

    tableBody.innerHTML = html || '<tr><td colspan="10" style="text-align:center;padding:20px;color:var(--winet-text-muted);">Sin registros</td></tr>';
  },

  /* ==================== MÓDULO SEGUIMIENTO POR CONTRATISTA ==================== */
  quickToggleCompResponsable(respName) {
    const sel = document.getElementById('compMatrixResponsable');
    if (!sel) return;
    sel.value = (sel.value === respName) ? '' : respName;
    this.syncCompMatrixStatusOptions();
    this.renderContrataLiquidadorMatrix();
  },

  syncCompMatrixStatusOptions() {
    const respSel = document.getElementById('compMatrixResponsable');
    const faseSel = document.getElementById('compMatrixFase');
    const statusSel = document.getElementById('compMatrixStatus');
    if (!statusSel) return;

    const selectedResp = (respSel?.value || '').trim().toUpperCase();
    const selectedFase = (faseSel?.value || '').trim().toUpperCase();
    const prevStatus = (statusSel.value || '').trim().toUpperCase();

    const availableStatuses = OFFICIAL_STATUSES.filter(s => {
      if (selectedFase && s.fase.toUpperCase() !== selectedFase) return false;
      if (selectedResp && s.responsable.toUpperCase() !== selectedResp) return false;
      return true;
    });

    let html = '<option value="">-- Todos los Status --</option>';
    let stillExists = false;
    availableStatuses.forEach(st => {
      const isMatch = st.status.toUpperCase() === prevStatus;
      if (isMatch) stillExists = true;
      html += `<option value="${st.status}" ${isMatch ? 'selected' : ''}>${st.status}</option>`;
    });

    statusSel.innerHTML = html;
    if (!stillExists) statusSel.value = '';
  },

  getCompMatrixFilteredPredios() {
    const respVal = (document.getElementById('compMatrixResponsable')?.value || '').trim().toUpperCase();
    const faseVal = (document.getElementById('compMatrixFase')?.value || '').trim().toUpperCase();
    const statusVal = (document.getElementById('compMatrixStatus')?.value || '').trim().toUpperCase();
    const mesVal = (document.getElementById('compMatrixMes')?.value || '').trim().toLowerCase();

    const baseWithoutResp = this.predios.filter(p => {
      if (faseVal && String(p.fase || '').toUpperCase() !== faseVal) return false;
      if (statusVal && String(p.status || '').toUpperCase() !== statusVal) return false;
      if (mesVal) {
        const pMes = this.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion);
        if (pMes !== mesVal) return false;
      }
      return true;
    });

    const filtered = respVal
      ? baseWithoutResp.filter(p => String(p.responsable || '').toUpperCase() === respVal)
      : baseWithoutResp;

    return { filtered, baseWithoutResp, respVal, faseVal, statusVal, mesVal };
  },

  renderContrataLiquidadorMatrix() {
    const thead = document.getElementById('contrataLiquidadorMatrixHead');
    const tbody = document.getElementById('contrataLiquidadorMatrixBody');
    const tfoot = document.getElementById('contrataLiquidadorMatrixFoot');
    if (!thead || !tbody || !tfoot) return;

    const { filtered, baseWithoutResp, respVal, faseVal, statusVal, mesVal } = this.getCompMatrixFilteredPredios();

    // Actualizar contadores rápidos de Liquidador vs Contrata
    const cntRespLiq = baseWithoutResp.filter(p => String(p.responsable || '').toUpperCase() === 'LIQUIDADOR').length;
    const cntRespContrata = baseWithoutResp.filter(p => String(p.responsable || '').toUpperCase() === 'CONTRATA').length;
    const elLiqCnt = document.getElementById('compMatrixRespLiqCount');
    const elConCnt = document.getElementById('compMatrixRespContrataCount');
    if (elLiqCnt) elLiqCnt.textContent = cntRespLiq.toLocaleString('es-PE');
    if (elConCnt) elConCnt.textContent = cntRespContrata.toLocaleString('es-PE');

    const btnLiq = document.getElementById('compQuickRespLiq');
    const btnCon = document.getElementById('compQuickRespContrata');
    if (btnLiq) {
      btnLiq.style.borderColor = respVal === 'LIQUIDADOR' ? 'var(--tx-sky)' : '';
      btnLiq.style.background = respVal === 'LIQUIDADOR' ? 'var(--surface-sky-tint)' : '';
    }
    if (btnCon) {
      btnCon.style.borderColor = respVal === 'CONTRATA' ? 'var(--tx-amber)' : '';
      btnCon.style.background = respVal === 'CONTRATA' ? 'var(--accent-gold-bg)' : '';
    }

    // Actualizar indicadores de filtros activos
    const badgeEl = document.getElementById('compMatrixCountBadge');
    if (badgeEl) {
      badgeEl.textContent = `${filtered.length.toLocaleString('es-PE')} ${filtered.length === 1 ? 'proyecto' : 'proyectos'} en matriz`;
    }
    const activeTagEl = document.getElementById('compMatrixActiveFiltersTag');
    if (activeTagEl) {
      const parts = [];
      if (respVal) parts.push(respVal);
      if (faseVal) parts.push(faseVal);
      if (statusVal) parts.push(statusVal);
      if (mesVal) parts.push(mesVal.charAt(0).toUpperCase() + mesVal.slice(1));
      activeTagEl.textContent = parts.length > 0 ? `${parts.length} filtro${parts.length > 1 ? 's' : ''}` : 'Todos';
    }

    // Obtener todos los liquidadores presentes en la base global (para mantener columnas estables)
    // y calcular totales con el subconjunto filtrado
    const liqTotals = {};
    const allLiqSet = new Set();
    this.predios.forEach(p => {
      const l = (p.liquidador || 'SIN ASIGNAR').trim();
      allLiqSet.add(l);
      if (liqTotals[l] === undefined) liqTotals[l] = 0;
    });

    // Mapa contrata -> { liquidador -> count, total }
    const matrixMap = {};
    CONTRATAS_OFICIALES.forEach(c => {
      matrixMap[c.nombre] = { nombre: c.nombre, total: 0, counts: {}, isInactive: CONTRATAS_INACTIVAS.includes(c.nombre) };
    });

    let maxCellVal = 1;
    filtered.forEach(p => {
      let cName = (p.contrata || 'SIN CONTRATA').trim();
      if (cName === 'SLICPARTNER') cName = 'SLIC';
      if (cName === 'INPROSOL') cName = 'B&H INPROSOL';
      const lName = (p.liquidador || 'SIN ASIGNAR').trim();

      allLiqSet.add(lName);
      if (liqTotals[lName] === undefined) liqTotals[lName] = 0;
      if (!matrixMap[cName]) {
        matrixMap[cName] = { nombre: cName, total: 0, counts: {}, isInactive: CONTRATAS_INACTIVAS.includes(cName) };
      }

      matrixMap[cName].counts[lName] = (matrixMap[cName].counts[lName] || 0) + 1;
      matrixMap[cName].total++;
      liqTotals[lName]++;

      if (matrixMap[cName].counts[lName] > maxCellVal) {
        maxCellVal = matrixMap[cName].counts[lName];
      }
    });

    // Ordenar liquidadores de mayor a menor carga en el filtro actual (los de 0 al final o solo los que tienen actividad si hay muchos)
    const activeLiqs = Array.from(allLiqSet).filter(l => (liqTotals[l] || 0) > 0);
    const liquidadores = (activeLiqs.length > 0 ? activeLiqs : Array.from(allLiqSet))
      .sort((a, b) => (liqTotals[b] || 0) - (liqTotals[a] || 0) || a.localeCompare(b));

    // Ordenar contratas: activas arriba por total descendente, inactivas abajo por total descendente
    const contratasRows = Object.values(matrixMap).sort((a, b) => {
      if (a.isInactive !== b.isInactive) return a.isInactive ? 1 : -1;
      if (b.total !== a.total) return b.total - a.total;
      return a.nombre.localeCompare(b.nombre);
    });

    // Renderizar THEAD (Estructura fiel a Imagen 2: LIQUIDADOR arriba, CONTRATA a la izquierda)
    const liqThs = liquidadores.map(l => {
      const color = LIQ_COLORS[l] || '#4ade80';
      const dot = `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${color};margin-right:4px;vertical-align:middle;"></span>`;
      return `<th class="comp-liq-th" title="Liquidador: ${l} (${liqTotals[l] || 0} proyectos)">${dot}${l}</th>`;
    }).join('');

    thead.innerHTML = `
      <tr>
        <th rowspan="2" class="comp-corner-th"><i class="fa fa-hard-hat" style="margin-right:5px;"></i>CONTRATA \\ LIQUIDADOR</th>
        <th colspan="${Math.max(1, liquidadores.length)}" class="comp-super-th"><i class="fa fa-user-check" style="margin-right:6px;"></i>LIQUIDADOR</th>
        <th rowspan="2" class="comp-total-th">TOTAL</th>
      </tr>
      <tr>
        ${liqThs || '<th class="comp-liq-th">Sin liquidadores</th>'}
      </tr>
    `;

    // Renderizar TBODY
    const isLight = this.currentTheme === 'light';
    let bodyHtml = '';
    contratasRows.forEach(row => {
      const safeContrata = row.nombre.replace(/'/g, "\\'");
      const cColor = isLight
        ? (row.isInactive ? '#475569' : '#005B0F')
        : (row.isInactive ? '#94a3b8' : (CONTRATA_COLORS[row.nombre] || '#4ade80'));

      let cellsHtml = '';
      if (liquidadores.length === 0) {
        cellsHtml = '<td class="comp-cell-zero">0</td>';
      } else {
        liquidadores.forEach(liq => {
          const cnt = row.counts[liq] || 0;
          const safeLiq = liq.replace(/'/g, "\\'");
          if (cnt === 0) {
            cellsHtml += `<td><span class="comp-cell-zero">0</span></td>`;
          } else {
            const ratio = Math.min(1, cnt / maxCellVal);
            let bgStyle = '';
            let txStyle = '';
            if (isLight) {
              const alpha = (0.10 + ratio * 0.34).toFixed(2);
              bgStyle = `rgba(0, 91, 15, ${alpha})`;
              txStyle = ratio > 0.6 ? '#003d0a' : '#005B0F';
            } else {
              const alpha = (0.16 + ratio * 0.44).toFixed(2);
              bgStyle = `rgba(0, 91, 15, ${alpha})`;
              txStyle = ratio > 0.55 ? '#ffffff' : '#86efac';
            }
            cellsHtml += `
              <td>
                <button type="button"
                        class="comp-cell-btn"
                        style="background:${bgStyle};color:${txStyle};border-color:${isLight ? 'rgba(0,91,15,0.22)' : 'rgba(74,222,128,0.28)'};"
                        onclick="LiquidacionesApp.drilldownFromCompMatrix('${safeContrata}', '${safeLiq}')"
                        title="Ver los ${cnt} proyecto(s) de ${row.nombre} asignados a ${liq} en la Hoja PREDIOS">
                  ${cnt}
                </button>
              </td>
            `;
          }
        });
      }

      bodyHtml += `
        <tr class="${row.isInactive ? 'comp-row-inactive' : ''}">
          <td class="comp-contrata-td"
              onclick="LiquidacionesApp.drilldownFromCompMatrix('${safeContrata}', '')"
              title="Clic para inspeccionar todos los proyectos filtrados de ${row.nombre}">
            <span style="color:${cColor};">${row.nombre}</span>
            ${row.isInactive ? '<span style="font-size:0.62rem;font-weight:600;color:var(--tx-muted);margin-left:5px;">(Inactiva)</span>' : ''}
          </td>
          ${cellsHtml}
          <td style="font-weight:800;color:var(--tx-primary);background:var(--surface-green-tint);">${row.total}</td>
        </tr>
      `;
    });

    tbody.innerHTML = bodyHtml || `<tr><td colspan="${liquidadores.length + 2}" style="padding:20px;color:var(--winet-text-muted);">Sin proyectos para los filtros seleccionados.</td></tr>`;

    // Renderizar TFOOT (Totales por Liquidador y Gran Total)
    const totalColsHtml = liquidadores.map(l => `<td>${(liqTotals[l] || 0).toLocaleString('es-PE')}</td>`).join('');
    tfoot.innerHTML = `
      <tr>
        <td><strong style="color:var(--tx-brand);">TOTAL GENERAL</strong></td>
        ${totalColsHtml || '<td>0</td>'}
        <td style="color:var(--tx-brand);font-size:0.88rem;">${filtered.length.toLocaleString('es-PE')}</td>
      </tr>
    `;
  },

  drilldownFromCompMatrix(contrataName, liquidadorName) {
    const { respVal, faseVal, statusVal, mesVal } = this.getCompMatrixFilteredPredios();

    this.selectedContrata = contrataName || 'TODAS';
    this.selectedPhase = faseVal || '';

    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    setVal('visorSearch', '');
    setVal('visorFase', faseVal);
    setVal('visorStatus', statusVal);
    setVal('visorResponsable', respVal);
    setVal('visorLiquidador', liquidadorName);
    setVal('visorMes', mesVal);

    this.renderContractorPills();
    this.updatePhaseCardHighlight();
    this.renderContractorSheet();

    const excelBar = document.getElementById('excelBookTitle');
    if (excelBar) {
      excelBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  resetCompMatrixFilters() {
    const r = document.getElementById('compMatrixResponsable');
    const f = document.getElementById('compMatrixFase');
    const s = document.getElementById('compMatrixStatus');
    const m = document.getElementById('compMatrixMes');
    if (r) r.value = '';
    if (f) f.value = '';
    this.syncCompMatrixStatusOptions();
    if (s) s.value = '';
    if (m) m.value = '';
    this.renderContrataLiquidadorMatrix();
  },

  exportContrataLiquidadorMatrixExcel() {
    if (typeof XLSX === 'undefined') {
      alert('Librería SheetJS no disponible.');
      return;
    }
    const { filtered, respVal, faseVal, statusVal, mesVal } = this.getCompMatrixFilteredPredios();

    const liqTotals = {};
    filtered.forEach(p => {
      const l = (p.liquidador || 'SIN ASIGNAR').trim();
      liqTotals[l] = (liqTotals[l] || 0) + 1;
    });
    const liquidadores = Object.keys(liqTotals).sort((a, b) => liqTotals[b] - liqTotals[a] || a.localeCompare(b));

    const contrataMap = {};
    CONTRATAS_OFICIALES.forEach(c => { contrataMap[c.nombre] = { total: 0, counts: {} }; });
    filtered.forEach(p => {
      let c = (p.contrata || 'SIN CONTRATA').trim();
      if (c === 'SLICPARTNER') c = 'SLIC';
      if (c === 'INPROSOL') c = 'B&H INPROSOL';
      const l = (p.liquidador || 'SIN ASIGNAR').trim();
      if (!contrataMap[c]) contrataMap[c] = { total: 0, counts: {} };
      contrataMap[c].counts[l] = (contrataMap[c].counts[l] || 0) + 1;
      contrataMap[c].total++;
    });

    const rows = Object.entries(contrataMap)
      .sort((a, b) => {
        const ia = CONTRATAS_INACTIVAS.includes(a[0]);
        const ib = CONTRATAS_INACTIVAS.includes(b[0]);
        if (ia !== ib) return ia ? 1 : -1;
        return b[1].total - a[1].total || a[0].localeCompare(b[0]);
      })
      .map(([cName, info]) => {
        const r = { CONTRATA: cName };
        liquidadores.forEach(l => { r[l] = info.counts[l] || 0; });
        r['TOTAL'] = info.total;
        return r;
      });

    const totalRow = { CONTRATA: 'TOTAL GENERAL' };
    liquidadores.forEach(l => { totalRow[l] = liqTotals[l] || 0; });
    totalRow['TOTAL'] = filtered.length;
    rows.push(totalRow);

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'CONTRATA_x_LIQUIDADOR');

    const suffix = [respVal, faseVal, statusVal, mesVal].filter(Boolean).join('_').replace(/\s+/g, '_') || 'GENERAL';
    XLSX.writeFile(wb, `COMPARATIVA_CONTRATA_LIQUIDADOR_${suffix}_WINET.xlsx`);
  },

  renderContractorPills() {
    const container = document.getElementById('contractorStripContainer');
    if (!container) return;

    let html = '';
    const isTodasActive = this.selectedContrata === 'TODAS';
    html += `
      <button class="contractor-pill ${isTodasActive ? 'active' : ''}" onclick="LiquidacionesApp.selectContrata('TODAS')">
        <i class="fa fa-layer-group" style="color:${isTodasActive ? '#ffffff' : '#4ade80'};"></i>
        <span>TODAS LAS CONTRATAS</span>
        <span class="contractor-pill-badge">${this.predios.length}</span>
      </button>
    `;

    CONTRATAS_OFICIALES.forEach(c => {
      const count = this.predios.filter(p => p.contrata === c.nombre || p.contrata === c.alias).length;
      const isActive = c.nombre === this.selectedContrata;
      html += `
        <button class="contractor-pill ${isActive ? 'active' : ''}" onclick="LiquidacionesApp.selectContrata('${c.nombre}')">
          <i class="fa fa-hard-hat" style="color:${isActive ? '#ffffff' : c.color};"></i>
          <span>${c.nombre}</span>
          <span class="contractor-pill-badge">${count}</span>
        </button>
      `;
    });

    container.innerHTML = html;
  },

  selectContrata(nombreContrata) {
    this.selectedContrata = nombreContrata;
    this.renderContractorPills();
    this.renderContractorSheet();
  },

  filterVisorByPhase(faseName) {
    const selFase = document.getElementById('visorFase');
    if (this.selectedPhase === faseName) {
      this.selectedPhase = '';
      if (selFase) selFase.value = '';
    } else {
      this.selectedPhase = faseName;
      if (selFase) selFase.value = faseName;
    }
    this.updatePhaseCardHighlight();
    this.renderContractorSheet();
  },

  updatePhaseCardHighlight() {
    document.querySelectorAll('.phase-card').forEach(c => c.classList.remove('active'));
    if (this.selectedPhase === 'CARGA FICHA') document.getElementById('cardPhaseCarga')?.classList.add('active');
    else if (this.selectedPhase === 'REVISION FICHA') document.getElementById('cardPhaseRevision')?.classList.add('active');
    else if (this.selectedPhase === 'FIRMA DE FICHA') document.getElementById('cardPhaseFirma')?.classList.add('active');
    else if (this.selectedPhase === 'ACTA Y RESUMEN') document.getElementById('cardPhaseActa')?.classList.add('active');
    else if (this.selectedPhase === 'CONTROL') document.getElementById('cardPhaseControl')?.classList.add('active');
  },

  resetVisorFilters() {
    if (document.getElementById('visorSearch')) document.getElementById('visorSearch').value = '';
    if (document.getElementById('visorFase')) document.getElementById('visorFase').value = '';
    if (document.getElementById('visorStatus')) document.getElementById('visorStatus').value = '';
    if (document.getElementById('visorResponsable')) document.getElementById('visorResponsable').value = '';
    if (document.getElementById('visorLiquidador')) document.getElementById('visorLiquidador').value = '';
    if (document.getElementById('visorMes')) document.getElementById('visorMes').value = '';
    this.selectedPhase = '';
    this.updatePhaseCardHighlight();
    this.renderContractorSheet();
  },

  renderContractorSheet() {
    const tbody = document.getElementById('excelGridBody');
    const bookTitleEl = document.getElementById('excelBookTitle');
    const visorKpiTotal = document.getElementById('visorKpiTotal');
    const visorKpiHabilitados = document.getElementById('visorKpiHabilitados');
    const visorKpiRq = document.getElementById('visorKpiRq');
    const visorKpiObs = document.getElementById('visorKpiObs');

    if (!tbody) return;

    if (bookTitleEl) {
      if (this.selectedContrata === 'TODAS') {
        bookTitleEl.innerHTML = `<i class="fa fa-file-excel" style="color:#005B0F;"></i> CONSOLIDADO 13 CONTRATISTAS 2026.xlsx`;
      } else {
        bookTitleEl.innerHTML = `<i class="fa fa-file-excel" style="color:#005B0F;"></i> LIQUIDACION ${this.selectedContrata} 2026.xlsx`;
      }
    }

    // Predios según selección de contrata
    const allContrataPredios = this.selectedContrata === 'TODAS'
      ? this.predios
      : this.predios.filter(p => 
          p.contrata === this.selectedContrata || 
          (p.contrata === 'SLICPARTNER' && this.selectedContrata === 'SLIC') ||
          (p.contrata === 'INPROSOL' && this.selectedContrata === 'B&H INPROSOL')
        );

    // 1A. Cuadro pequeño estático: Engloba SIEMPRE el Global de las 13 Contratas
    let gCarga = 0, gRevision = 0, gFirma = 0, gActa = 0, gControl = 0;
    this.predios.forEach(p => {
      const f = String(p.fase || '').toUpperCase();
      if (f.includes('CARGA')) gCarga++;
      else if (f.includes('REVISION')) gRevision++;
      else if (f.includes('FIRMA')) gFirma++;
      else if (f.includes('ACTA') || f.includes('RESUMEN')) gActa++;
      else if (f.includes('CONTROL')) gControl++;
      else gRevision++;
    });

    const setStaticEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val.toLocaleString('es-PE');
    };
    setStaticEl('staticGlobalTotal', this.predios.length);
    setStaticEl('staticGlobalCarga', gCarga);
    setStaticEl('staticGlobalRevision', gRevision);
    setStaticEl('staticGlobalFirma', gFirma);
    setStaticEl('staticGlobalActa', gActa);
    setStaticEl('staticGlobalControl', gControl);

    // 1B. Panel de 5 Tarjetas de Fases (Cuadro Rojo): Se actualiza dinámicamente según la Contratista seleccionada
    let pCarga = 0, pRevision = 0, pFirma = 0, pActa = 0, pControl = 0;
    allContrataPredios.forEach(p => {
      const f = String(p.fase || '').toUpperCase();
      if (f.includes('CARGA')) pCarga++;
      else if (f.includes('REVISION')) pRevision++;
      else if (f.includes('FIRMA')) pFirma++;
      else if (f.includes('ACTA') || f.includes('RESUMEN')) pActa++;
      else if (f.includes('CONTROL')) pControl++;
      else pRevision++;
    });

    const contrataTotal = allContrataPredios.length || 1;
    const scopeLabel = this.selectedContrata === 'TODAS' ? 'global' : `de ${this.selectedContrata}`;
    const contrataBadgeEl = document.getElementById('phaseCardsContrataBadge');
    if (contrataBadgeEl) {
      contrataBadgeEl.innerHTML = `<i class="fa fa-hard-hat"></i> Distribución por Fases de: <strong>${this.selectedContrata === 'TODAS' ? 'TODAS LAS CONTRATAS' : this.selectedContrata}</strong> (${allContrataPredios.length.toLocaleString('es-PE')} predios)`;
    }

    const setPhaseCard = (valId, subId, count, desc) => {
      const valEl = document.getElementById(valId);
      const subEl = document.getElementById(subId);
      if (valEl) valEl.textContent = count.toLocaleString('es-PE');
      const pct = allContrataPredios.length > 0 ? ((count / contrataTotal) * 100).toFixed(1) : '0.0';
      if (subEl) subEl.innerHTML = `<strong>${pct}%</strong> ${scopeLabel} &bull; ${desc}`;
    };

    setPhaseCard('phaseValCarga', 'phaseSubCarga', pCarga, 'Pendiente entregables');
    setPhaseCard('phaseValRevision', 'phaseSubRevision', pRevision, 'En revisión / subsanación');
    setPhaseCard('phaseValFirma', 'phaseSubFirma', pFirma, 'Firmas supervisor y jefatura');
    setPhaseCard('phaseValActa', 'phaseSubActa', pActa, 'Acta GIS y Ficha Resumen');
    setPhaseCard('phaseValControl', 'phaseSubControl', pControl, 'Solicitud de RQ Conforme');

    // 2. Extraer Valores de Filtros de la Barra (Imagen 2)
    const searchVal = (document.getElementById('visorSearch')?.value || '').trim().toLowerCase();
    const faseVal = (document.getElementById('visorFase')?.value || this.selectedPhase || '').trim().toUpperCase();
    const statusVal = (document.getElementById('visorStatus')?.value || '').trim().toUpperCase();
    const respVal = (document.getElementById('visorResponsable')?.value || '').trim().toUpperCase();
    const liqVal = (document.getElementById('visorLiquidador')?.value || '').trim();
    const mesVal = (document.getElementById('visorMes')?.value || '').trim().toLowerCase();

    // 3. Filtrar
    const filteredRows = allContrataPredios.filter(p => {
      if (searchVal) {
        const text = `${p.id} ${p.id_asociado} ${p.proyecto} ${p.distrito} ${p.supervisor} ${p.nro_ficha_resumen}`.toLowerCase();
        if (!text.includes(searchVal)) return false;
      }
      if (faseVal && String(p.fase || '').toUpperCase() !== faseVal) return false;
      if (statusVal && String(p.status || '').toUpperCase() !== statusVal) return false;
      if (respVal && String(p.responsable || '').toUpperCase() !== respVal) return false;
      if (liqVal && p.liquidador !== liqVal) return false;
      if (mesVal && String(p.mes_liquidacion || '').toLowerCase() !== mesVal) return false;
      return true;
    });

    // 4. Actualizar KPIs del header derecho
    const totalCount = filteredRows.length;
    let habCount = 0, rqCount = 0, obsCount = 0;
    filteredRows.forEach(p => {
      if (p.estado_operativo === 'HABILITADO') habCount++;
      if (String(p.status).includes('RQ')) rqCount++;
      if (p.fecha_observado || String(p.status).includes('OBSERV')) obsCount++;
    });

    if (visorKpiTotal) visorKpiTotal.textContent = totalCount;
    if (visorKpiHabilitados) visorKpiHabilitados.textContent = habCount;
    if (visorKpiRq) visorKpiRq.textContent = rqCount;
    if (visorKpiObs) visorKpiObs.textContent = obsCount;

    if (filteredRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="24" style="text-align:center;padding:40px;color:var(--winet-text-muted);">
            <i class="fa fa-info-circle" style="font-size:1.8rem;color:#94a3b8;display:block;margin-bottom:8px;"></i>
            No se encontraron predios en <strong>${this.selectedContrata}</strong> con los filtros seleccionados.<br>
            <span style="font-size:0.75rem;">(Pruebe limpiar los filtros con el botón "Limpiar")</span>
          </td>
        </tr>
      `;
      return;
    }

    // 5. Renderizar Cuadrícula Excel de 24 Columnas
    let html = '';
    filteredRows.forEach(p => {
      let respBadgeClass = 'badge-contrata';
      if (p.responsable === 'LIQUIDADOR') respBadgeClass = 'badge-liquidador';
      else if (p.responsable === 'SUPERVISOR') respBadgeClass = 'badge-supervisor';
      else if (p.responsable === 'JEFATURA') respBadgeClass = 'badge-jefatura';
      else if (p.responsable === 'CONTROL') respBadgeClass = 'badge-control';

      html += `
        <tr onclick="LiquidacionesApp.openPipelineModal('${p._uid || p.id}')" style="cursor:pointer;" title="Haga clic para ver la trazabilidad de hitos">
          <td class="cell-id">#${p.id}</td>
          <td style="text-align:center;color:#64748b;">${p.id_asociado || '-'}</td>
          <td class="cell-project">
            <i class="fa fa-building" style="color:var(--tx-brand);margin-right:4px;"></i>
            <strong>${p.proyecto}</strong>
          </td>
          <td style="text-align:center;">${p.fecha_habilitacion || '-'}</td>
          <td style="text-align:center;"><span style="font-weight:600;font-size:0.71rem;background:var(--surface-subtle);color:var(--tx-secondary);padding:2px 7px;border-radius:5px;">${p.tipo_trabajo || 'PEXT'}</span></td>
          <td style="text-align:center;font-weight:700;color:var(--tx-brand);">${p.canal || 'WINET'}</td>
          <td>${p.supervisor || '-'}</td>
          <td>${p.coordinador || '-'}</td>
          <td style="text-align:center;font-size:0.74rem;">${p.bloque || '-'}</td>
          <td style="text-align:center;"><span class="badge ${p.estado_operativo === 'HABILITADO' ? 'badge-liquidado' : 'badge-subsanacion'}">${p.estado_operativo || 'HABILITADO'}</span></td>
          <td style="font-size:0.74rem;">${p.tipo_construccion || '-'}</td>
          <td style="text-align:center;font-weight:600;color:var(--tx-primary);" title="Columna L (MES DE LIQUIDACION): ${p.mes_liquidacion_raw || p.mes_liquidacion || '-'}">${p.mes_liquidacion_raw || (p.mes_liquidacion || '-').toUpperCase()}</td>
          
          <!-- Columnas M-P: FASE, STATUS, RESPONSABLE, LIQUIDADOR -->
          <td style="font-weight:600;font-size:0.74rem;text-align:center;color:var(--tx-secondary);">${p.fase}</td>
          <td style="text-align:center;"><span class="badge ${p.status === 'SOLICITUD DE RQ' ? 'badge-liquidado' : p.status.includes('OBSERV') ? 'badge-observado' : 'badge-subsanacion'}">${p.status}</span></td>
          <td style="text-align:center;"><span class="badge ${respBadgeClass}">${p.responsable}</span></td>
          <td style="font-size:0.77rem;font-weight:600;color:var(--tx-primary);">${p.liquidador || '-'}</td>
          
          <!-- Columnas Q-X: Hitos y Firmas -->
          <td style="text-align:center;">${p.fecha_carga_entregables || '-'}</td>
          <td style="text-align:center;color:var(--tx-rose);font-weight:600;">${p.fecha_observado || '-'}</td>
          <td style="text-align:center;color:var(--tx-sky);font-weight:600;">${p.fecha_subsanacion || '-'}</td>
          <td style="text-align:center;">${p.fecha_firma_liquidador || '-'}</td>
          <td style="text-align:center;">${p.fecha_firma_supervisor || '-'}</td>
          <td style="text-align:center;font-weight:700;color:var(--tx-brand);">${p.fecha_envio_rq || '-'}</td>
          <td style="text-align:center;"><strong style="color:var(--tx-brand);">${p.nro_ficha_resumen || '-'}</strong></td>
          <td style="text-align:center;color:var(--tx-brand-soft);font-weight:700;">${p.fecha_firma_acta_gis || '-'}</td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  },

  /* ==================== MODAL DE TRAZABILIDAD ==================== */
  openPipelineModal(predioId) {
    const key = String(predioId).trim();
    const predio = this.predios.find(p => p._uid === key) || this.predios.find(p => String(p.id).trim() === key);
    if (!predio) return;

    const modalBody = document.getElementById('modalDetailBody');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalTitle = document.getElementById('modalDetailTitle');

    if (!modalBody || !modalBackdrop) return;

    if (modalTitle) {
      modalTitle.innerHTML = `<i class="fa fa-sitemap"></i> TRAZABILIDAD DE HITOS: #${predio.id} - ${predio.proyecto} (${predio.contrata})`;
    }

    const step1Done = Boolean(predio.fecha_habilitacion);
    const step2Done = Boolean(predio.fecha_carga_entregables);
    const step3Done = Boolean(predio.fecha_firma_liquidador);
    const step4Done = Boolean(predio.fecha_firma_supervisor);
    const step5Done = Boolean(predio.fecha_envio_rq || predio.fecha_firma_acta_gis);

    let respBadgeClass = 'badge-contrata';
    if (predio.responsable === 'LIQUIDADOR') respBadgeClass = 'badge-liquidador';
    else if (predio.responsable === 'SUPERVISOR') respBadgeClass = 'badge-supervisor';
    else if (predio.responsable === 'JEFATURA') respBadgeClass = 'badge-jefatura';
    else if (predio.responsable === 'CONTROL') respBadgeClass = 'badge-control';

    modalBody.innerHTML = `
      <div class="timeline-stepper">
        <div class="timeline-step ${step1Done ? 'completed' : ''}">
          <div class="step-node">${step1Done ? '&#10003;' : '1'}</div>
          <div class="step-title">Habilitación Campo</div>
          <div class="step-date">${predio.fecha_habilitacion || 'Pendiente'}</div>
        </div>
        <div class="timeline-step ${step2Done ? 'completed' : 'active'}">
          <div class="step-node">${step2Done ? '&#10003;' : '2'}</div>
          <div class="step-title">Carga Entregables</div>
          <div class="step-date">${predio.fecha_carga_entregables || 'En Proceso'}</div>
        </div>
        <div class="timeline-step ${step3Done ? 'completed' : ''}">
          <div class="step-node">${step3Done ? '&#10003;' : '3'}</div>
          <div class="step-title">Firma Liquidador</div>
          <div class="step-date">${predio.fecha_firma_liquidador || 'En Revisión'}</div>
        </div>
        <div class="timeline-step ${step4Done ? 'completed' : ''}">
          <div class="step-node">${step4Done ? '&#10003;' : '4'}</div>
          <div class="step-title">Firma Supervisor</div>
          <div class="step-date">${predio.fecha_firma_supervisor || 'Pendiente'}</div>
        </div>
        <div class="timeline-step ${step5Done ? 'completed' : ''}">
          <div class="step-node">${step5Done ? '&#10003;' : '5'}</div>
          <div class="step-title">Envío RQ & GIS</div>
          <div class="step-date">${predio.fecha_envio_rq || predio.fecha_firma_acta_gis || 'Pendiente'}</div>
        </div>
      </div>

      <div class="detail-grid" style="margin-top:24px;">
        <div class="detail-item">
          <div class="detail-label">ID Predio / Asociado</div>
          <div class="detail-value" style="color:var(--tx-brand);font-size:1.05rem;">#${predio.id} ${predio.id_asociado ? `(${predio.id_asociado})` : ''}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Proyecto / Edificio</div>
          <div class="detail-value">${predio.proyecto}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Contratista</div>
          <div class="detail-value" style="font-weight:700;color:var(--tx-brand);">${predio.contrata}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Fase Actual</div>
          <div class="detail-value" style="font-weight:700;color:var(--tx-primary);">${predio.fase}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Status Actual</div>
          <div class="detail-value"><span class="badge badge-subsanacion">${predio.status}</span></div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Responsable Actual</div>
          <div class="detail-value"><span class="badge ${respBadgeClass}">${predio.responsable}</span></div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Supervisor / Coordinador</div>
          <div class="detail-value">${predio.supervisor || '-'} / ${predio.coordinador || '-'}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Liquidador</div>
          <div class="detail-value">${predio.liquidador || '-'}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Nro. Ficha Resumen</div>
          <div class="detail-value" style="color:var(--tx-brand);font-weight:700;">${predio.nro_ficha_resumen || 'PENDIENTE'}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Acta GIS</div>
          <div class="detail-value" style="color:var(--tx-brand-soft);font-weight:700;">${predio.fecha_firma_acta_gis || 'Pendiente'}</div>
        </div>
      </div>

      <!-- MATRIZ DE ESTADO DE LAS COLUMNAS DE FECHAS Y AVANCES (D, Q A AA) -->
      <div style="margin-top:18px;border-top:1px solid var(--border-subtle);padding-top:14px;">
        <strong style="color:var(--tx-primary);font-size:0.84rem;display:flex;align-items:center;gap:6px;margin-bottom:10px;">
          <i class="fa fa-tasks" style="color:var(--tx-brand);"></i> Matriz de Fechas y Avances en SharePoint (Col D y Cols Q a AA):
        </strong>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));gap:8px;">
          ${[{ col: 'D', field: 'fecha_habilitacion', titulo: 'FECHA HABILITACION', responsable: 'CAMPO' }, ...COLUMNAS_AVANCE].map(col => {
            const val = predio[col.field];
            const isDone = this.isCellAvance(val);
            const colTitle = col.titulo || col.title || col.col;
            const colRole = col.responsable || col.role || 'LIQUIDADOR';
            const roleColor = colRole === 'CONTRATA' ? 'var(--tx-brand)' : colRole === 'SUPERVISOR' ? 'var(--tx-sky)' : colRole === 'CAMPO' ? 'var(--tx-teal)' : 'var(--tx-secondary)';
            return `
              <div style="border:1px solid ${isDone ? 'var(--border-green)' : 'var(--border-subtle)'};background:${isDone ? 'var(--surface-green-tint)' : 'var(--surface-inset)'};border-radius:8px;padding:8px 10px;font-size:0.74rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:4px;">
                  <span style="font-weight:600;color:var(--tx-primary);">${col.col}: ${colTitle}</span>
                  <span style="font-size:0.63rem;padding:1px 6px;border-radius:4px;background:var(--surface-subtle);border:1px solid ${roleColor};color:${roleColor};font-weight:700;">${colRole}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:0.74rem;color:${isDone ? 'var(--tx-brand)' : 'var(--tx-muted)'};font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;">
                    ${isDone ? (val || 'Completado') : 'Pendiente'}
                  </span>
                  <span style="font-size:0.85rem;color:${isDone ? 'var(--tx-brand)' : 'var(--tx-zero)'};font-weight:bold;">
                    ${isDone ? '&#10003;' : '&#9675;'}
                  </span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${predio.link_entregables ? `
        <div style="margin-top:16px;padding:12px;background:var(--surface-green-tint);border:1px solid var(--border-green);border-radius:10px;">
          <strong style="color:var(--tx-brand);font-size:0.79rem;"><i class="fa fa-cloud-download-alt"></i> Carpeta de Entregables de la Contrata:</strong><br>
          <a href="${predio.link_entregables}" target="_blank" style="color:var(--tx-brand-soft);font-size:0.8rem;word-break:break-all;font-weight:600;">
            ${predio.link_entregables}
          </a>
        </div>
      ` : ''}

      ${predio.observaciones ? `
        <div style="margin-top:12px;padding:12px;background:var(--surface-rose-tint);border:1px solid var(--border-rose);border-radius:10px;">
          <strong style="color:var(--tx-rose);font-size:0.79rem;"><i class="fa fa-comment-dots"></i> Observaciones Técnicas de WINET:</strong>
          <pre style="white-space:pre-wrap;font-family:inherit;font-size:0.75rem;color:var(--tx-rose);margin:6px 0 0 0;line-height:1.5;">${predio.observaciones}</pre>
        </div>
      ` : ''}
    `;

    modalBackdrop.classList.add('show');
  },

  closeDetailModal() {
    const modalBackdrop = document.getElementById('modalBackdrop');
    if (modalBackdrop) modalBackdrop.classList.remove('show');
  },

  exportContrataExcel() {
    if (typeof XLSX === 'undefined') return alert('Librería XLSX no disponible.');

    const contrataPredios = this.predios.filter(p => p.contrata === this.selectedContrata);
    const exportRows = contrataPredios.map(p => ({
      'ID': p.id,
      'ID_ASOCIADO': p.id_asociado,
      'PROYECTO': p.proyecto,
      'FECHA HABILITACIÓN': p.fecha_habilitacion,
      'TIPO DE TRABAJO': p.tipo_trabajo,
      'CANAL': p.canal,
      'SUPERVISOR': p.supervisor,
      'COORDINADOR': p.coordinador,
      'BLOQUE': p.bloque,
      'ESTADO OPERATIVO': p.estado_operativo,
      'TIPO DE CONSTRUCCIÓN': p.tipo_construccion,
      'MES DE LIQUIDACIÓN': p.mes_liquidacion,
      'FASE': p.fase,
      'STATUS': p.status,
      'RESPONSABLE': p.responsable,
      'LIQUIDADOR': p.liquidador,
      'FECHA DE CARGA DE ENTREGABLES': p.fecha_carga_entregables,
      'FECHA DE OBSERVADO': p.fecha_observado,
      'FECHA DE SUBSANACIÓN': p.fecha_subsanacion,
      'FECHA FIRMA LIQUIDADOR': p.fecha_firma_liquidador,
      'FECHA FIRMA SUPERVISOR': p.fecha_firma_supervisor,
      'FECHA ENVIO DE RQ (A CONTRATA)': p.fecha_envio_rq,
      'NRO. FICHA RESUMEN': p.nro_ficha_resumen,
      'FECHA DE FIRMA FICHA RESUMEN ACTA GIS': p.fecha_firma_acta_gis
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PREDIOS');

    XLSX.writeFile(workbook, `LIQUIDACION_${this.selectedContrata}_2026_PREDIOS.xlsx`);
  },

  setupDropzone() {
    const dropzone = document.getElementById('excelDropzone');
    const fileInput = document.getElementById('excelFileInput');

    if (!dropzone || !fileInput) return;

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files && files.length > 0) this.processExcelFiles(files);
    });

    fileInput.addEventListener('change', (e) => {
      const files = e.target.files;
      if (files && files.length > 0) this.processExcelFiles(files);
    });
  },

  async processExcelFiles(fileList) {
    if (typeof XLSX === 'undefined') return alert('SheetJS no cargado');

    const logBox = document.getElementById('uploadLogBox');
    if (logBox) {
      logBox.style.display = 'block';
      logBox.innerHTML = '<div style="color:#005B0F;font-weight:700;"><i class="fa fa-spinner fa-spin"></i> Sincronizando libros de SharePoint...</div>';
    }

    let totalImported = 0;
    const logs = [];

      for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      try {
        const data = await this.readExcelWorkbook(file);
        if (data && data.length > 0) {
          totalImported += data.length;
          logs.push(`&#10004; <strong>${file.name}</strong>: ${data.length} predios actualizados en hoja PREDIOS.`);
          const bookContrata = data[0].contrata;
          this.predios = this.predios.filter(p => p.contrata !== bookContrata).concat(data);
        }
      } catch (err) {
        logs.push(`&#10060; <strong>${file.name}</strong>: Error de lectura.`);
      }
    }

    if (logBox) {
      logBox.innerHTML = `
        <div style="font-weight:700;color:var(--winet-green-primary);margin-bottom:6px;">
          Sincronización Completada: ${totalImported} registros consolidados.
        </div>
        <ul style="font-size:0.8rem;list-style:none;padding:0;">${logs.map(l => `<li>${l}</li>`).join('')}</ul>
      `;
    }

    this.normalizeWorkflowData();
    this.recalculateAll();
    this.populateSlicers();
    this.renderBIDashboard();
    this.renderContractorPills();
    this.renderContractorSheet();
  },

  readExcelWorkbook(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          let targetSheet = workbook.SheetNames.find(n => n.toUpperCase().trim() === 'PREDIOS') || workbook.SheetNames[0];
          const worksheet = workbook.Sheets[targetSheet];
          if (!worksheet) return resolve([]);

          const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
          if (!rawRows || rawRows.length < 2) return resolve([]);

          let headerRowIndex = 0;
          for (let r = 0; r < Math.min(8, rawRows.length); r++) {
            const rowStr = rawRows[r].join(' ').toUpperCase();
            if (rowStr.includes('PROYECTO') || rowStr.includes('HABILITAC') || rowStr.includes('SUPERVISOR')) {
              headerRowIndex = r;
              break;
            }
          }

          const headers = rawRows[headerRowIndex].map(h => String(h || '').trim().toUpperCase());
          const deducedContrata = this.deduceContrataFromFilename(file.name);

          const parsed = [];
          for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
            const row = rawRows[r];
            if (!row || row.length === 0) continue;
            const rec = this.mapRow(row, headers, deducedContrata, r + 1, file.name);
            if (rec && rec.id && rec.proyecto) parsed.push(rec);
          }
          resolve(parsed);
        } catch (err) { reject(err); }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    });
  },

  formatCellDate(val) {
    if (val === undefined || val === null || val === '') return '';
    if (val instanceof Date) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (typeof val === 'number' && val > 30000 && val < 60000) {
      const base = new Date(1899, 11, 30);
      const target = new Date(base.getTime() + val * 86400000);
      const y = target.getFullYear();
      const m = String(target.getMonth() + 1).padStart(2, '0');
      const d = String(target.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return String(val).trim();
  },

  mapRow(row, headers, fallbackContrata, rowNum = 0, fileName = '') {
    const cleanHeaders = headers.map(h => String(h || '').toUpperCase().replace(/\s+/g, ' ').trim());
    const getVal = (patterns) => {
      for (let p of patterns) {
        let idx = cleanHeaders.findIndex(h => h === p);
        if (idx < 0) idx = cleanHeaders.findIndex(h => h.includes(p));
        if (idx >= 0 && row[idx] !== undefined && row[idx] !== '') return this.formatCellDate(row[idx]);
      }
      return '';
    };
    const getDateVal = (patterns) => {
      return this.normalizeDateValue(getVal(patterns));
    };

    const id = getVal(['ID', 'CODIGO PROYECTO', 'N°']);
    const proyecto = getVal(['PROYECTO', 'NOMBRE DEL EDIFICIO', 'EDIFICIO']);
    if (!id && !proyecto) return null;
    // Omitir filas auxiliares de listas desplegables sin ID ni fecha/status de predio
    if (!id && !getVal(['FECHA HABILITACION', 'FECHA HABILIT', 'HABILITACION']) && !getVal(['STATUS'])) return null;

    const fechaHab = getDateVal(['FECHA HABILITACION', 'FECHA HABILIT', 'HABILITACION']);
    // Columna L (índice 11) es siempre MES DE LIQUIDACION según Imagen 2
    const rawMesColL = (row[11] !== undefined && row[11] !== '') ? String(row[11]).trim() : getVal(['MES DE LIQUIDACION', 'MES LIQUIDACION']);
    const mesLiqNorm = this.normalizeMonthName(rawMesColL, fechaHab);

    const colQ = getDateVal(['FECHA DE CARGA DE ENTREGABLES', 'CARGA DE ENTREGABLES']);
    const colR = getDateVal(['FECHA DE OBSERVACION1', 'OBSERVACION1', 'OBSERVACIÓN1', 'OBSERVADO', 'FECHA DE OBSERVACION']);
    const colS = getDateVal(['FECHA DE SUBSANACION1', 'SUBSANACION1', 'SUBSANACIÓN1', 'FECHA DE SUBSANACION']);
    const colT = getDateVal(['FECHA FIRMA DE LIQUIDADOR', 'FIRMA DE LIQUIDADOR', 'FIRMA LIQUIDADOR']);
    const colU = getDateVal(['FECHA FIRMA SUPERVISOR', 'FIRMA SUPERVISOR', 'FIRMA DE SUPERVISOR']);
    const colV = getDateVal(['FECHA ENVIO DE ACTA GIS (A CONTRATA)', 'ENVIO DE ACTA GIS', 'ENVIO ACTA GIS', 'ENVIO DE RQ']);
    const colW = getVal(['NRO, FICHA RESUMEN', 'NRO. FICHA RESUMEN', 'NRO FICHA RESUMEN']);
    const colX = getDateVal(['FECHA DE CARGA FICHA RESUMEN Y ACTA GIS', 'CARGA FICHA RESUMEN Y ACTA GIS', 'FIRMA FICHA RESUMEN ACTA GIS', 'CARGA FR']);
    const colY = getDateVal(['FECHA OBS DE FICHA RESUMEN', 'OBS DE FICHA RESUMEN', 'OBS FICHA RESUMEN']);
    const colZ = getDateVal(['FECHA DE SUB FICHA RESUMEN', 'SUB FICHA RESUMEN', 'SUBSANACION FICHA RESUMEN']);
    const colAA = getDateVal(['FECHA DE ENVIO DE ACTA Y FR CONTROL ADM', 'CONTROL ADM', 'ENVIO DE ACTA Y FR']);

    const rawMonto = getVal(['TOTAL LIQUIDADO', 'MONTO LIQUIDADO', 'VALORIZACION']);
    const parsedMonto = parseFloat(String(rawMonto).replace(/[^0-9.-]/g, ''));
    const rawPuertos = getVal(['PUERTOS HABILITADOS', 'PUERTOS']);
    const parsedPuertos = parseInt(String(rawPuertos).replace(/[^0-9]/g, ''), 10);

    return {
      id: id || Math.floor(Math.random() * 90000 + 10000).toString(),
      id_asociado: getVal(['ID_ASOCIADOS', 'ID_ASOCIADO', 'ID ASOCIADO']),
      proyecto: proyecto || 'PREDIO',
      fila_excel: rowNum,
      archivo_excel: fileName || `LIQUIDACION ${fallbackContrata} 2026.xlsx`,
      contrata: fallbackContrata,
      fecha_habilitacion: fechaHab,
      tipo_trabajo: getVal(['TIPO DE TRABAJO', 'TIPO TRABAJO']) || 'PEXT',
      canal: getVal(['CANAL']) || 'WINET',
      supervisor: getVal(['SUPERVISOR']) || 'SIN ASIGNAR',
      coordinador: getVal(['COORDINADOR']) || 'GUSTAVO L.',
      bloque: getVal(['BLOQUE']) || 'BLOQUE 1',
      estado_operativo: getVal(['ESTADO OPERATIVO']) || 'HABILITADO',
      tipo_construccion: getVal(['TIPO DE CONSTRUCCION']) || 'HUNTING-CONSTRUCCION',
      mes_liquidacion: mesLiqNorm,
      mes_liquidacion_raw: rawMesColL ? rawMesColL.toUpperCase() : mesLiqNorm.toUpperCase(),
      fase: getVal(['FASE']) || 'REVISION FICHA',
      status: getVal(['STATUS']) || 'SOLICITUD DE RQ',
      responsable: getVal(['RESPONSABLE']) || 'CONTROL',
      liquidador: getVal(['LIQUIDADOR']) || 'SIN ASIGNAR',
      col_q_carga_entregables: colQ,
      col_r_observacion1: colR,
      col_s_subsanacion1: colS,
      col_t_firma_liquidador: colT,
      col_u_firma_supervisor: colU,
      col_v_envio_acta_gis: colV,
      col_w_nro_ficha_resumen: /^(F\.?I\.?|N\.?A\.?|N\/A|-|0)$/i.test(colW) ? '' : colW,
      col_x_carga_fr_acta_gis: colX,
      col_y_obs_ficha_resumen: colY,
      col_z_sub_ficha_resumen: colZ,
      col_aa_envio_acta_fr_control: colAA,
      fecha_carga_entregables: colQ,
      fecha_observado: colR,
      fecha_subsanacion: colS,
      fecha_firma_liquidador: colT,
      fecha_firma_supervisor: colU,
      fecha_envio_rq: colV,
      nro_ficha_resumen: /^(F\.?I\.?|N\.?A\.?|N\/A|-|0)$/i.test(colW) ? '' : colW,
      fecha_firma_acta_gis: colX,
      distrito: getVal(['DISTRITO']) || 'LIMA',
      link_entregables: getVal(['LINK ENTREGABLES', 'LINK']),
      observaciones: getVal(['OBSERVACIONES DE WIN', 'OBSERVACIONES']),
      hogares: 40,
      puertos: (!isNaN(parsedPuertos) && parsedPuertos > 0) ? parsedPuertos : 24,
      monto_s: (!isNaN(parsedMonto) && parsedMonto > 0) ? Math.round(parsedMonto * 100) / 100 : 3500.00
    };
  },

  deduceContrataFromFilename(filename) {
    const fn = filename.toUpperCase();
    for (let c of CONTRATAS_OFICIALES) {
      if (fn.includes(c.nombre)) return c.nombre;
    }
    return 'SLIC';
  },

  recalculateAll() {
    this.calculateKPIs();
    this.renderKPIs();
    this.renderBarrido();
    this.renderContrataLiquidadorMatrix();
    if (window.JotaBot) window.JotaBot.updateStatusMeta();
  },

  calculateKPIs(customList = null) {
    const list = Array.isArray(customList) ? customList : this.predios;
    let enControl = 0;
    let ladoContrata = 0;
    let contrataCarga = 0;
    let contrataObs = 0;
    let contrataFr = 0;
    let monto = 0;
    const contratasSet = new Set();

    list.forEach(p => {
      const f = String(p.fase || '').toUpperCase();
      const st = String(p.status || '').toUpperCase();
      const resp = String(p.responsable || '').toUpperCase();

      if (f.includes('CONTROL') || st.includes('RQ')) {
        enControl++;
      }
      if (resp === 'CONTRATA') {
        ladoContrata++;
        if (f.includes('CARGA')) contrataCarga++;
        else if (st.includes('OBSERV')) contrataObs++;
        else contrataFr++;
      }
      if (p.contrata) contratasSet.add(p.contrata);
      monto += (p.monto_s || 3500);
    });

    this.kpis = {
      total: list.length,
      enControl,
      pctControl: list.length > 0 ? ((enControl / list.length) * 100).toFixed(1) : '0.0',
      ladoContrata,
      pctLadoContrata: list.length > 0 ? ((ladoContrata / list.length) * 100).toFixed(1) : '0.0',
      contrataCarga,
      contrataObs,
      contrataFr,
      contratasCount: contratasSet.size || 13,
      monto
    };
    return this.kpis;
  },

  renderKPIs(customList = null) {
    const k = this.calculateKPIs(customList);
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const setHtml = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };

    setVal('kpiTotalPredios', k.total.toLocaleString('es-PE'));
    setVal('kpiTotalSub', `${(k.total * 48).toLocaleString('es-PE')} UUII en Seguimiento`);

    // Tarjeta 2: % Avance de proyectos derivados a Control (Fase Final)
    setVal('kpiAvanceControlPct', `${k.pctControl}%`);
    const barEl = document.getElementById('kpiAvanceControlBar');
    if (barEl) barEl.style.width = `${Math.min(100, parseFloat(k.pctControl) || 0)}%`;
    setHtml('kpiAvanceControlSub', `<strong>${k.enControl.toLocaleString('es-PE')}</strong> de <strong>${k.total.toLocaleString('es-PE')}</strong> proyectos derivados a Control`);

    // Tarjeta 3: Proyectos del lado de la Contrata (Responsable: CONTRATA)
    setVal('kpiLadoContrata', k.ladoContrata.toLocaleString('es-PE'));
    setHtml('kpiLadoContrataSub', `<strong>${k.pctLadoContrata}%</strong> del total &bull; Pend. Entreg.: <strong>${k.contrataCarga}</strong> | Obs.: <strong>${k.contrataObs}</strong> | FR: <strong>${k.contrataFr}</strong>`);

    // Tarjeta 4: Valorización de Obra
    setVal('kpiMontoTotal', `S/ ${k.monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
    setHtml('kpiMontoSub', `<span style="color:var(--tx-brand);font-weight:600;">${k.contratasCount} ${k.contratasCount === 1 ? 'Contratista' : 'Contratistas'}</span> en evaluación`);
  },

  renderBarrido() {
    const tbody = document.getElementById('barridoTableBody');
    if (!tbody) return;

    const stats = {};
    CONTRATAS_OFICIALES.forEach(c => {
      stats[c.nombre] = { nombre: c.nombre, color: c.color, total: 0, gis: 0, rq: 0, obs: 0 };
    });

    this.predios.forEach(p => {
      let c = p.contrata;
      if (c === 'SLICPARTNER') c = 'SLIC';
      if (!stats[c]) stats[c] = { nombre: c, color: '#64748b', total: 0, gis: 0, rq: 0, obs: 0 };
      stats[c].total++;
      if (p.fecha_firma_acta_gis) stats[c].gis++;
      if (String(p.status).includes('RQ')) stats[c].rq++;
      if (p.fecha_observado && !p.fecha_subsanacion) stats[c].obs++;
    });

    let html = '';
    const allStats = Object.values(stats).map(st => {
      st.pctNum = st.total > 0 ? (st.gis / st.total) * 100 : 0;
      st.isInactive = CONTRATAS_INACTIVAS.includes(st.nombre);
      return st;
    });
    const sortBarridoDesc = (a, b) => (b.pctNum !== a.pctNum) ? (b.pctNum - a.pctNum) : (b.total - a.total);
    const orderedBarrido = [
      ...allStats.filter(s => !s.isInactive).sort(sortBarridoDesc),
      ...allStats.filter(s => s.isInactive).sort(sortBarridoDesc)
    ];

    orderedBarrido.forEach(st => {
      const pct = st.total > 0 ? st.pctNum.toFixed(1) : 0;
      const trStyle = st.isInactive ? 'background:var(--surface-inactive);' : '';
      const tdNameStyle = st.isInactive ? 'background:var(--surface-inactive-head);color:var(--tx-secondary);' : '';
      const brandCol = this.currentTheme === 'light' ? '#005B0F' : (CONTRATA_COLORS[st.nombre] || st.color);
      html += `
        <tr style="${trStyle}">
          <td style="${tdNameStyle}"><strong style="color:${st.isInactive ? 'var(--tx-secondary)' : brandCol};">${st.nombre}</strong></td>
          <td style="text-align:center;"><strong style="color:var(--tx-primary);">${st.total}</strong></td>
          <td style="text-align:center;color:var(--tx-brand);font-weight:700;">${st.gis}</td>
          <td style="text-align:center;color:var(--tx-amber);font-weight:700;">${st.rq}</td>
          <td style="text-align:center;color:var(--tx-rose);font-weight:700;">${st.obs}</td>
          <td style="width:160px;">
            <div class="progress-bar-wrap">
              <div class="progress-bar-fill" style="width:${pct}%;"></div>
            </div>
            <span style="font-size:0.7rem;font-weight:600;color:var(--tx-secondary);">${pct}%</span>
          </td>
          <td style="text-align:right;">
            <button class="btn btn-primary btn-sm" onclick="LiquidacionesApp.irAVisor('${st.nombre}')">
              <i class="fa fa-table"></i> Hoja PREDIOS
            </button>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  },

  /* ==================== MÓDULO SEGUIMIENTO POR LIQUIDADOR (COLUMNAS Q A AA & ROLES) ==================== */
  isCellAvance(val) {
    if (val === null || val === undefined) return false;
    const s = String(val).trim();
    return s !== '' && s !== '-' && s !== '0' && s !== 'undefined' && s !== 'null' && !/^(F\.?I\.?|N\.?A\.?|N\/A|PENDIENTE|SIN FECHA)$/i.test(s);
  },

  isCellAvanceOnDate(p, colDef, fechaVal) {
    if (!colDef) return false;
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();
    if (colFiltro !== 'ALL' && colFiltro !== 'D' && colDef.col !== colFiltro) return false;

    const val = p[colDef.field] || (colDef.legacyField ? p[colDef.legacyField] : '');
    if (!this.isCellAvance(val)) return false;
    if (!fechaVal) return true;
    if (colDef.isCode) {
      return false;
    }
    return val === fechaVal;
  },

  countPredioAvances(p, fechaVal) {
    let count = 0;
    COLUMNAS_AVANCE.forEach(c => {
      if (this.isCellAvanceOnDate(p, c, fechaVal)) count++;
    });
    return count;
  },

  applyLiqSlicers() {
    const liqVal = (document.getElementById('liqSlicerLiquidador')?.value || '').trim();
    const contrataVal = (document.getElementById('liqSlicerContrata')?.value || '').trim();
    const supervisorVal = (document.getElementById('liqSlicerSupervisor')?.value || '').trim();
    const mesVal = (document.getElementById('liqSlicerMes')?.value || '').trim().toLowerCase();
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();

    const targetDateCols = colFiltro === 'ALL'
      ? COLUMNAS_FECHAS_SHAREPOINT
      : COLUMNAS_FECHAS_SHAREPOINT.filter(c => c.col === colFiltro);

    this.liqFilteredPredios = this.predios.filter(p => {
      if (liqVal && p.liquidador !== liqVal) return false;
      if (contrataVal && p.contrata !== contrataVal && !(contrataVal === 'SLIC' && p.contrata === 'SLICPARTNER') && !(contrataVal === 'B&H INPROSOL' && p.contrata === 'INPROSOL')) return false;
      if (supervisorVal && p.supervisor !== supervisorVal) return false;
      if (mesVal && String(p.mes_liquidacion || '').toLowerCase() !== mesVal) return false;

      // Búsqueda de Fecha Diaria en las columnas de fechas que existen en SharePoint (D, Q, R, S, T, U, V, X, Y, Z, AA)
      if (fechaVal) {
        const hasDateInCols = targetDateCols.some(c => p[c.field] === fechaVal);
        if (!hasDateInCols) return false;
      } else if (colFiltro !== 'ALL') {
        const hasAnyDateInCol = targetDateCols.some(c => this.isCellAvance(p[c.field]));
        if (!hasAnyDateInCol) return false;
      }
      return true;
    });

    const countEl = document.getElementById('liqFilterCount');
    if (countEl) countEl.textContent = `${this.liqFilteredPredios.length} predios asignados`;

    // Actualizar badge de fecha evaluada
    const badgeDateEl = document.getElementById('liqDailyDateBadge');
    if (badgeDateEl) {
      if (fechaVal) {
        const parts = fechaVal.split('-');
        const dStr = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : fechaVal;
        const colTag = colFiltro === 'ALL' ? 'Cols D, Q a AA' : `Col ${colFiltro}`;
        badgeDateEl.innerHTML = `<i class="fa fa-calendar-day"></i> Fecha Buscada: <strong>${dStr}</strong> (${colTag} &bull; ${this.liqFilteredPredios.length} predios)`;
      } else if (colFiltro !== 'ALL') {
        badgeDateEl.innerHTML = `<i class="fa fa-columns"></i> Columna Filtrada: <strong>Col ${colFiltro}</strong> (${this.liqFilteredPredios.length} con fecha)`;
      } else {
        badgeDateEl.innerHTML = `<i class="fa fa-calendar-alt"></i> Acumulado: Todas las fechas`;
      }
    }

    this.renderDateColumnBreakdown();
    this.renderLiquidadoresDashboard();
  },

  filterBySharePointColumn(colCode) {
    const selCol = document.getElementById('liqSlicerColumnaFecha');
    if (!selCol) return;
    if (selCol.value === colCode) {
      selCol.value = 'ALL';
    } else {
      selCol.value = colCode;
    }
    this.populateSharePointDateSelect();
    this.applyLiqSlicers();
  },

  getMatchedCellsForDate(basePredios, fechaVal, colFiltro = 'ALL') {
    if (!fechaVal) return [];
    const targetCols = colFiltro === 'ALL'
      ? COLUMNAS_FECHAS_SHAREPOINT
      : COLUMNAS_FECHAS_SHAREPOINT.filter(c => c.col === colFiltro);

    const matchedCells = [];
    const parts = fechaVal.split('-');
    const fechaDmy = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : fechaVal;

    basePredios.forEach((p, idx) => {
      const rowNum = p.fila_excel || (idx + 2);
      const bookName = p.archivo_excel || `LIQUIDACION ${p.contrata} 2026.xlsx`;
      targetCols.forEach(c => {
        const val = p[c.field];
        if (val === fechaVal) {
          let personaResp = p.liquidador || '-';
          if (c.responsable === 'CONTRATA' || c.responsable === 'CAMPO') personaResp = p.contrata || '-';
          else if (c.responsable === 'SUPERVISOR') personaResp = p.supervisor || '-';

          matchedCells.push({
            celda: `${c.col}${rowNum}`,
            col: c.col,
            colTitulo: c.titulo || c.label,
            colShort: c.shortLabel,
            colColor: c.color,
            rolColumna: c.responsable,
            personaResponsable: personaResp,
            fechaIso: fechaVal,
            fechaDmy: fechaDmy,
            archivoExcel: bookName,
            filaExcel: rowNum,
            contrata: p.contrata,
            id: p.id,
            uid: p._uid || p.id,
            proyecto: p.proyecto,
            mesLiquidacion: p.mes_liquidacion_raw || (p.mes_liquidacion || '').toUpperCase(),
            liquidador: p.liquidador || '-',
            supervisor: p.supervisor || '-',
            fase: p.fase,
            status: p.status
          });
        }
      });
    });

    return matchedCells;
  },

  buildMatchedCellsHtml(matchedCells, fechaVal, colFiltro = 'ALL') {
    if (!fechaVal) return '';
    const parts = fechaVal.split('-');
    const dmy = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : fechaVal;

    if (matchedCells.length === 0) {
      return `
        <div style="margin-top:10px;padding:14px 16px;background:var(--surface-inset);border:1px dashed var(--border-subtle);border-radius:10px;text-align:center;color:var(--winet-text-muted);font-size:0.78rem;">
          <i class="fa fa-info-circle" style="color:var(--tx-brand);margin-right:6px;"></i>
          No se encontraron celdas en los libros Excel con la fecha <strong style="color:var(--tx-primary);">${dmy}</strong> ${colFiltro !== 'ALL' ? `en la Columna ${colFiltro}` : 'en las columnas evaluadas'}.
        </div>
      `;
    }

    const groupedByCol = {};
    matchedCells.forEach(mc => {
      if (!groupedByCol[mc.col]) {
        groupedByCol[mc.col] = {
          col: mc.col,
          colTitulo: mc.colTitulo,
          colColor: mc.colColor,
          rolColumna: mc.rolColumna,
          cells: []
        };
      }
      groupedByCol[mc.col].cells.push(mc);
    });

    const summaryCardsHtml = Object.values(groupedByCol).map(g => {
      const cellTags = g.cells.slice(0, 12).map(cell =>
        `<span style="display:inline-block;background:var(--surface-subtle);border:1px solid var(--border-subtle);border-radius:4px;padding:1px 6px;font-family:monospace;font-size:0.69rem;font-weight:700;color:var(--tx-primary);" title="${cell.archivoExcel} | Celda ${cell.celda} | #${cell.id} ${cell.proyecto}">${cell.celda} <span style="color:var(--tx-muted);font-weight:500;">(${cell.contrata})</span></span>`
      ).join(' ');
      const moreCount = g.cells.length > 12 ? `<span style="font-size:0.68rem;color:var(--tx-muted);font-weight:600;">+${g.cells.length - 12} más</span>` : '';

      return `
        <div style="background:var(--winet-bg-card-solid);border:1px solid var(--border-subtle);border-left:3px solid ${g.colColor};border-radius:8px;padding:8px 10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
            <strong style="font-size:0.73rem;color:var(--tx-primary);">
              <span style="background:${g.colColor};color:#fff;padding:1px 6px;border-radius:4px;margin-right:4px;font-size:0.67rem;">COL ${g.col}</span>
              ${g.colTitulo}
            </strong>
            <span style="background:var(--surface-green-strong);color:var(--tx-brand);padding:1px 8px;border-radius:99px;font-size:0.69rem;font-weight:700;white-space:nowrap;">
              ${g.cells.length} ${g.cells.length === 1 ? 'celda' : 'celdas'}
            </span>
          </div>
          <div style="font-size:0.67rem;color:var(--winet-text-muted);margin-bottom:5px;">
            Responsable de columna: <strong style="color:var(--tx-secondary);">${g.rolColumna}</strong>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
            ${cellTags} ${moreCount}
          </div>
        </div>
      `;
    }).join('');

    const rowsHtml = matchedCells.map((mc, idx) => {
      let roleBadgeBg = 'var(--surface-subtle)', roleBadgeColor = 'var(--tx-secondary)';
      if (mc.rolColumna === 'CONTRATA') { roleBadgeBg = 'var(--surface-green-strong)'; roleBadgeColor = 'var(--tx-brand)'; }
      else if (mc.rolColumna === 'SUPERVISOR') { roleBadgeBg = 'var(--surface-sky-tint)'; roleBadgeColor = 'var(--tx-sky)'; }
      else if (mc.rolColumna === 'LIQUIDADOR') { roleBadgeBg = 'var(--status-auditoria-bg)'; roleBadgeColor = 'var(--tx-violet)'; }
      else if (mc.rolColumna === 'CAMPO') { roleBadgeBg = 'var(--surface-sky-tint)'; roleBadgeColor = 'var(--tx-teal)'; }

      return `
        <tr onclick="LiquidacionesApp.openPipelineModal('${mc.uid}')" style="cursor:pointer;" title="Clic para abrir trazabilidad del predio #${mc.id}">
          <td style="text-align:center;color:var(--winet-text-muted);font-weight:600;">${idx + 1}</td>
          <td style="text-align:center;">
            <span style="display:inline-block;background:#005B0F;border:1px solid var(--border-green);color:#ffffff;font-family:monospace;font-size:0.76rem;font-weight:700;padding:2px 8px;border-radius:5px;letter-spacing:0.5px;">
              ${mc.celda}
            </span>
          </td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="background:${mc.colColor};color:#ffffff;font-size:0.67rem;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;">
                COL ${mc.col}
              </span>
              <strong style="color:var(--tx-primary);font-size:0.73rem;">${mc.colTitulo}</strong>
            </div>
          </td>
          <td style="text-align:center;">
            <span style="background:var(--surface-green-strong);color:var(--tx-brand);border:1px solid var(--border-green);padding:2px 7px;border-radius:4px;font-weight:700;font-size:0.73rem;">
              ${mc.fechaDmy}
            </span>
          </td>
          <td>
            <span style="display:inline-block;background:${roleBadgeBg};color:${roleBadgeColor};font-size:0.65rem;font-weight:700;padding:1px 6px;border-radius:4px;margin-right:4px;">
              ${mc.rolColumna}
            </span>
            <strong style="font-size:0.73rem;color:var(--tx-primary);">${mc.personaResponsable}</strong>
          </td>
          <td>
            <strong style="color:var(--tx-brand);font-size:0.73rem;">${mc.contrata}</strong>
            <div style="font-size:0.65rem;color:var(--winet-text-muted);">${mc.archivoExcel} (Fila ${mc.filaExcel})</div>
          </td>
          <td>
            <strong style="color:var(--tx-brand);">#${mc.id}</strong> &mdash; <strong style="color:var(--tx-primary);">${mc.proyecto}</strong>
          </td>
          <td style="text-align:center;font-weight:600;font-size:0.72rem;color:var(--tx-secondary);">${mc.mesLiquidacion || '-'}</td>
          <td style="font-size:0.72rem;color:var(--winet-text-muted);">${mc.liquidador} / ${mc.supervisor}</td>
        </tr>
      `;
    }).join('');

    return `
      <div style="margin-top:12px;background:var(--winet-bg-card-solid);border:1px solid var(--border-green);border-radius:12px;overflow:hidden;">
        <div style="background:var(--surface-green-tint);padding:11px 16px;border-bottom:1px solid var(--border-green);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <strong style="color:var(--tx-brand);font-size:0.85rem;">
              <i class="fa fa-table" style="color:var(--tx-brand);margin-right:6px;"></i>
              Lista de Celdas en los Excel con Fecha <span style="text-decoration:underline;">${dmy}</span> (${matchedCells.length} ${matchedCells.length === 1 ? 'celda encontrada' : 'celdas encontradas'})
            </strong>
            <span style="display:block;font-size:0.7rem;color:var(--tx-secondary);">
              Identificación exacta de coordenada de celda (Columna + Fila en hoja PREDIOS), nombre de columna, contratista y responsable.
            </span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="LiquidacionesApp.exportMatchedCellsExcel()" style="font-size:0.72rem;padding:4px 10px;">
            <i class="fa fa-file-excel"></i> Exportar Lista de Celdas (${matchedCells.length})
          </button>
        </div>

        <div style="padding:10px 14px;background:var(--surface-inset);border-bottom:1px solid var(--border-subtle);">
          <div style="font-size:0.7rem;font-weight:600;color:var(--winet-text-muted);text-transform:uppercase;margin-bottom:6px;">
            <i class="fa fa-columns" style="color:var(--tx-brand);"></i> Desglose de Celdas por Columna del Excel (${Object.keys(groupedByCol).length} ${Object.keys(groupedByCol).length === 1 ? 'columna con actividad' : 'columnas con actividad'} el ${dmy}):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:8px;">
            ${summaryCardsHtml}
          </div>
        </div>

        <div class="table-responsive" style="max-height:390px;overflow-y:auto;border:none;border-radius:0;">
          <table class="winet-table" style="font-size:0.73rem;margin:0;">
            <thead style="position:sticky;top:0;z-index:2;">
              <tr>
                <th style="width:42px;text-align:center;">N°</th>
                <th style="width:95px;text-align:center;">Celda Excel</th>
                <th style="min-width:230px;">Columna a la que Pertenece</th>
                <th style="width:105px;text-align:center;">Fecha en Celda</th>
                <th style="min-width:170px;">Responsable de Columna</th>
                <th style="min-width:185px;">Libro Excel / Contratista</th>
                <th style="min-width:210px;">ID / Proyecto (Edificio)</th>
                <th style="width:100px;text-align:center;">Mes (Col. L)</th>
                <th style="min-width:140px;">Liquidador / Sup.</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  exportMatchedCellsExcel() {
    if (typeof XLSX === 'undefined') return alert('Librería SheetJS no disponible.');
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    if (!fechaVal) return alert('Seleccione primero una fecha para exportar sus celdas.');

    const liqVal = (document.getElementById('liqSlicerLiquidador')?.value || '').trim();
    const contrataVal = (document.getElementById('liqSlicerContrata')?.value || '').trim();
    const supervisorVal = (document.getElementById('liqSlicerSupervisor')?.value || '').trim();
    const mesVal = (document.getElementById('liqSlicerMes')?.value || '').trim().toLowerCase();
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();

    const basePredios = this.predios.filter(p => {
      if (liqVal && p.liquidador !== liqVal) return false;
      if (contrataVal && p.contrata !== contrataVal && !(contrataVal === 'SLIC' && p.contrata === 'SLICPARTNER') && !(contrataVal === 'B&H INPROSOL' && p.contrata === 'INPROSOL')) return false;
      if (supervisorVal && p.supervisor !== supervisorVal) return false;
      if (mesVal && String(p.mes_liquidacion || '').toLowerCase() !== mesVal) return false;
      return true;
    });

    const matchedCells = this.getMatchedCellsForDate(basePredios, fechaVal, colFiltro);
    if (matchedCells.length === 0) return alert('No hay celdas para exportar en la fecha seleccionada.');

    const rows = matchedCells.map((mc, idx) => ({
      'N°': idx + 1,
      'CELDA EXCEL': mc.celda,
      'LETRA COLUMNA': `COL ${mc.col}`,
      'NOMBRE DE COLUMNA EN EXCEL': mc.colTitulo,
      'FECHA EN CELDA': mc.fechaDmy,
      'ROL RESPONSABLE COLUMNA': mc.rolColumna,
      'ENCARGADO / RESPONSABLE': mc.personaResponsable,
      'CONTRATISTA': mc.contrata,
      'LIBRO EXCEL': mc.archivoExcel,
      'FILA EXCEL': mc.filaExcel,
      'ID PREDIO': mc.id,
      'PROYECTO / EDIFICIO': mc.proyecto,
      'MES DE LIQUIDACION (COL L)': mc.mesLiquidacion,
      'LIQUIDADOR': mc.liquidador,
      'SUPERVISOR': mc.supervisor,
      'FASE ACTUAL': mc.fase,
      'STATUS ACTUAL': mc.status
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'CELDAS_POR_FECHA');
    XLSX.writeFile(wb, `CELDAS_AVANCE_${fechaVal}_WINET.xlsx`);
  },

  renderDateColumnBreakdown() {
    const container = document.getElementById('liqDateColumnBreakdown');
    const img3Container = document.getElementById('img3CellsListContainer');
    const img3Input = document.getElementById('img3FechaInput');
    if (!container) return;

    const liqVal = (document.getElementById('liqSlicerLiquidador')?.value || '').trim();
    const contrataVal = (document.getElementById('liqSlicerContrata')?.value || '').trim();
    const supervisorVal = (document.getElementById('liqSlicerSupervisor')?.value || '').trim();
    const mesVal = (document.getElementById('liqSlicerMes')?.value || '').trim().toLowerCase();
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();

    if (img3Input && img3Input.value !== fechaVal) {
      img3Input.value = fechaVal;
    }

    const basePredios = this.predios.filter(p => {
      if (liqVal && p.liquidador !== liqVal) return false;
      if (contrataVal && p.contrata !== contrataVal && !(contrataVal === 'SLIC' && p.contrata === 'SLICPARTNER') && !(contrataVal === 'B&H INPROSOL' && p.contrata === 'INPROSOL')) return false;
      if (supervisorVal && p.supervisor !== supervisorVal) return false;
      if (mesVal && String(p.mes_liquidacion || '').toLowerCase() !== mesVal) return false;
      return true;
    });

    let totalMatchesAcrossCols = 0;
    const colCounts = COLUMNAS_FECHAS_SHAREPOINT.map(c => {
      let cnt = 0;
      basePredios.forEach(p => {
        const val = p[c.field];
        if (fechaVal) {
          if (val === fechaVal) cnt++;
        } else {
          if (this.isCellAvance(val)) cnt++;
        }
      });
      totalMatchesAcrossCols += cnt;
      return { ...c, count: cnt };
    });

    const matchedCells = fechaVal ? this.getMatchedCellsForDate(basePredios, fechaVal, colFiltro) : [];
    const matchedCellsHtml = fechaVal ? this.buildMatchedCellsHtml(matchedCells, fechaVal, colFiltro) : '';

    let headerText = '';
    if (fechaVal) {
      const parts = fechaVal.split('-');
      const dmy = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : fechaVal;
      headerText = `<i class="fa fa-search" style="color:var(--tx-brand);"></i> <strong style="color:var(--tx-primary);">Búsqueda de Avance en Celdas de Excel para el <span style="color:var(--tx-brand);text-decoration:underline;">${dmy}</span>:</strong> <span><strong style="color:var(--tx-primary);">${matchedCells.length}</strong> celdas encontradas en <strong style="color:var(--tx-primary);">${this.liqFilteredPredios.length}</strong> predios</span> <span style="color:var(--winet-text-muted);font-size:0.7rem;">(Clic en una columna para filtrar)</span>`;
    } else {
      headerText = `<i class="fa fa-calendar-check" style="color:var(--tx-brand);"></i> <strong style="color:var(--tx-primary);">Fechas Registradas por Columna de SharePoint (Q a AA y D):</strong> <span>${totalMatchesAcrossCols.toLocaleString('es-PE')} celdas con fecha en ${basePredios.length.toLocaleString('es-PE')} predios</span> <span style="color:var(--winet-text-muted);font-size:0.7rem;">(Coloque una fecha arriba para inspeccionar celdas)</span>`;
    }

    const pillsHtml = colCounts.map(c => {
      const isSelectedCol = colFiltro === c.col;
      const hasMatches = c.count > 0;
      const bg = isSelectedCol
        ? '#005B0F'
        : (fechaVal && hasMatches ? 'var(--surface-green-tint)' : 'var(--surface-subtle)');
      const border = isSelectedCol
        ? '1.5px solid #22c55e'
        : (fechaVal && hasMatches ? '1px solid var(--border-green)' : '1px solid var(--border-subtle)');
      const textColor = isSelectedCol ? '#ffffff' : 'var(--tx-primary)';
      const countBg = isSelectedCol
        ? '#ffffff'
        : (hasMatches ? c.color : 'var(--surface-inactive)');
      const countColor = isSelectedCol
        ? '#005B0F'
        : (hasMatches ? '#ffffff' : 'var(--tx-muted)');

      return `
        <button type="button"
                onclick="LiquidacionesApp.filterBySharePointColumn('${c.col}')"
                title="${c.label} (${c.responsable}): ${c.count} celdas"
                style="display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:7px;background:${bg};border:${border};color:${textColor};font-size:0.71rem;font-weight:600;cursor:pointer;transition:all 0.15s;opacity:${(!hasMatches && fechaVal) ? '0.45' : '1'};">
          <span>${c.shortLabel}</span>
          <span style="padding:1px 6px;border-radius:99px;background:${countBg};color:${countColor};font-size:0.69rem;font-weight:700;">
            ${c.count.toLocaleString('es-PE')}
          </span>
        </button>
      `;
    }).join('');

    container.style.display = 'block';
    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-size:0.75rem;color:var(--winet-text-secondary);">
        <div>${headerText}</div>
        ${(fechaVal || colFiltro !== 'ALL') ? `
          <button type="button" class="btn btn-light btn-sm" onclick="LiquidacionesApp.clearLiqDateFilter()" style="padding:2px 8px;font-size:0.7rem;font-weight:600;color:var(--tx-rose);border-color:var(--border-rose);">
            <i class="fa fa-times"></i> Quitar filtro de fecha/columna
          </button>
        ` : ''}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${pillsHtml}
      </div>
      ${matchedCellsHtml}
    `;

    if (img3Container) {
      if (fechaVal) {
        img3Container.style.display = 'block';
        img3Container.innerHTML = matchedCellsHtml;
      } else {
        img3Container.style.display = 'none';
        img3Container.innerHTML = '';
      }
    }
  },

  clearLiqDateFilter() {
    const input = document.getElementById('liqSlicerFecha');
    const select = document.getElementById('liqSlicerFechaSelect');
    const img3Input = document.getElementById('img3FechaInput');
    const colSel = document.getElementById('liqSlicerColumnaFecha');
    if (input) input.value = '';
    if (select) select.value = '';
    if (img3Input) img3Input.value = '';
    if (colSel) colSel.value = 'ALL';
    this.populateSharePointDateSelect();
    this.applyLiqSlicers();
  },

  selectQuickDate(dateStr) {
    const input = document.getElementById('liqSlicerFecha');
    const select = document.getElementById('liqSlicerFechaSelect');
    const img3Input = document.getElementById('img3FechaInput');
    if (input) input.value = dateStr;
    if (select) select.value = dateStr;
    if (img3Input) img3Input.value = dateStr;
    this.applyLiqSlicers();
  },

  resetLiqSlicers() {
    if (document.getElementById('liqSlicerLiquidador')) document.getElementById('liqSlicerLiquidador').value = '';
    if (document.getElementById('liqSlicerContrata')) document.getElementById('liqSlicerContrata').value = '';
    if (document.getElementById('liqSlicerSupervisor')) document.getElementById('liqSlicerSupervisor').value = '';
    if (document.getElementById('liqSlicerMes')) document.getElementById('liqSlicerMes').value = '';
    if (document.getElementById('liqSlicerFecha')) document.getElementById('liqSlicerFecha').value = '';
    if (document.getElementById('liqSlicerFechaSelect')) document.getElementById('liqSlicerFechaSelect').value = '';
    if (document.getElementById('img3FechaInput')) document.getElementById('img3FechaInput').value = '';
    if (document.getElementById('liqSlicerColumnaFecha')) document.getElementById('liqSlicerColumnaFecha').value = 'ALL';
    this.populateSharePointDateSelect();
    this.applyLiqSlicers();
  },

  switchScoreboardRole(role) {
    this.currentScoreboardRole = role;
    const btnMap = {
      'LIQUIDADOR': 'tabScoreboardLiq',
      'CONTRATA': 'tabScoreboardContrata',
      'SUPERVISOR': 'tabScoreboardSup',
      'CONSOLIDADO': 'tabScoreboardConsolidado'
    };
    Object.values(btnMap).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('active');
    });
    const activeEl = document.getElementById(btnMap[role]);
    if (activeEl) activeEl.classList.add('active');

    this.renderScoreboards();
  },

  filterChartCards(role) {
    this.currentChartRoleFilter = role;
    const btnMap = {
      'ALL': 'filterChartRoleAll',
      'LIQUIDADOR': 'filterChartRoleLiq',
      'CONTRATA': 'filterChartRoleContrata',
      'SUPERVISOR': 'filterChartRoleSup'
    };
    Object.values(btnMap).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('active');
    });
    const activeEl = document.getElementById(btnMap[role]);
    if (activeEl) activeEl.classList.add('active');

    // Mostrar / Ocultar tarjetas de gráficos según data-role
    const cards = document.querySelectorAll('#liqChartsGrid .liq-chart-card');
    cards.forEach(card => {
      const cardRole = card.getAttribute('data-role');
      if (role === 'ALL' || cardRole === role) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  },

  renderLiquidadoresDashboard() {
    const list = this.liqFilteredPredios;
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();

    // 1. Cálculo de KPIs por Responsabilidad (Imagen 2)
    let totalAvanceGlobal = 0;
    let contrataAvance = 0;
    let supervisorAvance = 0;
    let liquidadorAvance = 0;

    list.forEach(p => {
      COLUMNAS_AVANCE.forEach(c => {
        if (this.isCellAvanceOnDate(p, c, fechaVal)) {
          totalAvanceGlobal++;
          if (c.responsable === 'CONTRATA') contrataAvance++;
          else if (c.responsable === 'SUPERVISOR') supervisorAvance++;
          else if (c.responsable === 'LIQUIDADOR') liquidadorAvance++;
        }
      });
    });

    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setVal('liqKpiTotal', list.length.toLocaleString('es-PE'));
    setVal('liqKpiAvanceGlobal', totalAvanceGlobal.toLocaleString('es-PE'));
    setVal('liqKpiContrata', contrataAvance.toLocaleString('es-PE'));
    setVal('liqKpiSupervisor', supervisorAvance.toLocaleString('es-PE'));
    setVal('liqKpiLiquidador', liquidadorAvance.toLocaleString('es-PE'));

    const setHtml = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };
    const totalPotentialContrata = list.length * 2;
    const totalPotentialSup = list.length * 2;
    const totalPotentialLiq = list.length * 7;

    setHtml('liqKpiContrataSub', `Cols Q y S &bull; <strong>${totalPotentialContrata > 0 ? ((contrataAvance / totalPotentialContrata) * 100).toFixed(1) : 0}%</strong>`);
    setHtml('liqKpiSupervisorSub', `Cols U y Z &bull; <strong>${totalPotentialSup > 0 ? ((supervisorAvance / totalPotentialSup) * 100).toFixed(1) : 0}%</strong>`);
    setHtml('liqKpiLiquidadorSub', `Cols R, T, V, W, X, Y, AA &bull; <strong>${totalPotentialLiq > 0 ? ((liquidadorAvance / totalPotentialLiq) * 100).toFixed(1) : 0}%</strong>`);

    // 2. Gráfico Multi-Línea de Avance Total Diario por Liquidador
    this.renderDailyLiquidadorLineChart();

    // 3. Scoreboards interactivos por Rol
    this.renderScoreboards();
    this.renderQuickDatesButtons();

    // 4. Gráficos de Hitos de las 11 Columnas (Imagen 3 Actualizada)
    this.renderAllColumnCharts();

    // 5. Tabla Detalle de Predios (Imagen 4)
    this.renderLiquidadorTable(list);
  },

  hexToRgba(hex, alpha = 1) {
    const clean = String(hex || '#005B0F').replace('#', '');
    if (clean.length !== 6) return `rgba(0, 91, 15, ${alpha})`;
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  },

  getWeekMondayInfo(isoDate) {
    const parts = String(isoDate || '').split('-');
    if (parts.length !== 3) return null;
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    if (isNaN(d.getTime())) return null;

    // Lunes como inicio de semana
    const dayOfWeek = d.getDay(); // 0=Dom, 1=Lun, ...
    const diffToMonday = dayOfWeek === 0 ? -6 : (1 - dayOfWeek);
    const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

    const fmtIso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const fmtShort = (dt) => `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const monthNamesShort = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    const mondayIso = fmtIso(monday);
    return {
      weekKey: mondayIso,
      label: `Semana ${fmtShort(monday)} al ${fmtShort(sunday)} (${monthNamesShort[monday.getMonth()]})`,
      shortLabel: `Sem ${fmtShort(monday)}-${fmtShort(sunday)}`
    };
  },

  onChangeDailyWeekFilter() {
    this.renderDailyLiquidadorLineChart();
  },

  onChangeDailyRangeFilter() {
    const weekSel = document.getElementById('liqDailyWeekSelect');
    if (weekSel && weekSel.value && weekSel.value !== 'GROUP_BY_WEEKS') {
      weekSel.value = '';
    }
    this.renderDailyLiquidadorLineChart();
  },

  toggleHighlightLiquidador(liqName) {
    if (!liqName || this.highlightedLiquidador === liqName) {
      this.highlightedLiquidador = null;
    } else {
      this.highlightedLiquidador = liqName;
    }
    this.renderDailyLiquidadorLineChart();
  },

  renderDailyLiquidadorLineChart() {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('chartDailyLiquidadorTotal');
    if (!canvas) return;

    if (this.chartInstances['chartDailyLiquidadorTotal']) {
      this.chartInstances['chartDailyLiquidadorTotal'].destroy();
    }

    const liqVal = (document.getElementById('liqSlicerLiquidador')?.value || '').trim();
    const contrataVal = (document.getElementById('liqSlicerContrata')?.value || '').trim();
    const supervisorVal = (document.getElementById('liqSlicerSupervisor')?.value || '').trim();
    const mesVal = (document.getElementById('liqSlicerMes')?.value || '').trim().toLowerCase();
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();
    const rangeVal = (document.getElementById('liqDailyLineRangeSelect')?.value || '2026-11').trim();
    const weekSelEl = document.getElementById('liqDailyWeekSelect');
    const selectedWeekVal = (weekSelEl?.value || '').trim();

    // Filtrar por Liquidador, Contrata, Supervisor y Mes
    const basePredios = this.predios.filter(p => {
      if (liqVal && p.liquidador !== liqVal) return false;
      if (contrataVal && p.contrata !== contrataVal && !(contrataVal === 'SLIC' && p.contrata === 'SLICPARTNER') && !(contrataVal === 'B&H INPROSOL' && p.contrata === 'INPROSOL')) return false;
      if (supervisorVal && p.supervisor !== supervisorVal) return false;
      if (mesVal && String(p.mes_liquidacion || '').toLowerCase() !== mesVal) return false;
      return true;
    });

    // Columnas de avance de Liquidador con fecha (R, T, V, X, Y, AA)
    const liqDateCols = COLUMNAS_AVANCE.filter(c => c.responsable === 'LIQUIDADOR' && !c.isCode);
    const activeCols = (colFiltro !== 'ALL' && liqDateCols.some(c => c.col === colFiltro))
      ? liqDateCols.filter(c => c.col === colFiltro)
      : liqDateCols;

    // Mapa: dateIso -> { liquidador -> count } y Mapa de Semanas
    const dateLiqCounts = {};
    const weeksMap = {};
    const liquidadoresSet = new Set();

    basePredios.forEach(p => {
      const liqName = (p.liquidador || 'SIN ASIGNAR').trim();
      activeCols.forEach(colDef => {
        const d = p[colDef.field] || (colDef.legacyField ? p[colDef.legacyField] : '');
        if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
          liquidadoresSet.add(liqName);
          if (!dateLiqCounts[d]) dateLiqCounts[d] = {};
          dateLiqCounts[d][liqName] = (dateLiqCounts[d][liqName] || 0) + 1;

          const wk = this.getWeekMondayInfo(d);
          if (wk) {
            if (!weeksMap[wk.weekKey]) {
              weeksMap[wk.weekKey] = { ...wk, total: 0, dates: new Set(), liqCounts: {} };
            }
            weeksMap[wk.weekKey].total++;
            weeksMap[wk.weekKey].dates.add(d);
            weeksMap[wk.weekKey].liqCounts[liqName] = (weeksMap[wk.weekKey].liqCounts[liqName] || 0) + 1;
          }
        }
      });
    });

    // Poblar selector de semanas dinámicamente
    if (weekSelEl) {
      const sortedWeeksDesc = Object.values(weeksMap).sort((a, b) => b.weekKey.localeCompare(a.weekKey));
      let wkHtml = `<option value="" ${selectedWeekVal === '' ? 'selected' : ''}>-- Todas las Semanas (Usar Rango) --</option>`;
      wkHtml += `<option value="GROUP_BY_WEEKS" ${selectedWeekVal === 'GROUP_BY_WEEKS' ? 'selected' : ''}>📊 Agrupar Eje X por Semanas (${sortedWeeksDesc.length} sem.)</option>`;
      sortedWeeksDesc.forEach(w => {
        wkHtml += `<option value="${w.weekKey}" ${selectedWeekVal === w.weekKey ? 'selected' : ''}>${w.label} — ${w.total} avances</option>`;
      });
      weekSelEl.innerHTML = wkHtml;
    }

    const todayIso = this.getTodayIso();
    const globalFechaExplicit = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    // Excluir fechas futuras por error tipográfico en Excel (ej. 31/12/2026) salvo que el usuario la busque explícitamente
    const allSortedDates = Object.keys(dateLiqCounts)
      .filter(d => d <= todayIso || (globalFechaExplicit && d === globalFechaExplicit))
      .sort((a, b) => a.localeCompare(b));
    const isGroupedByWeeks = selectedWeekVal === 'GROUP_BY_WEEKS';
    let displayIsoDates = [];
    let labels = [];

    if (isGroupedByWeeks) {
      let sortedWeekKeys = Object.keys(weeksMap).sort((a, b) => a.localeCompare(b));
      if (/^\d{4}-\d{2}$/.test(rangeVal)) {
        const filteredWks = sortedWeekKeys.filter(wk => Array.from(weeksMap[wk].dates).some(d => d.startsWith(rangeVal)));
        if (filteredWks.length > 0) sortedWeekKeys = filteredWks;
      } else if (rangeVal === 'LAST_20') {
        sortedWeekKeys = sortedWeekKeys.slice(-8);
      } else if (rangeVal === 'LAST_35') {
        sortedWeekKeys = sortedWeekKeys.slice(-12);
      }
      displayIsoDates = sortedWeekKeys;
      labels = sortedWeekKeys.map(wk => weeksMap[wk].shortLabel);
    } else if (selectedWeekVal && weeksMap[selectedWeekVal]) {
      displayIsoDates = Array.from(weeksMap[selectedWeekVal].dates).sort((a, b) => a.localeCompare(b));
      const dayNamesShort = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      labels = displayIsoDates.map(iso => {
        const parts = iso.split('-');
        const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        return `${dayNamesShort[dt.getDay()]} ${parseInt(parts[2], 10)}/${parseInt(parts[1], 10)}`;
      });
    } else {
      if (/^\d{4}-\d{2}$/.test(rangeVal)) {
        displayIsoDates = allSortedDates.filter(d => d.startsWith(rangeVal));
        if (displayIsoDates.length === 0) {
          displayIsoDates = allSortedDates.slice(-20);
        }
      } else if (rangeVal === 'LAST_20') {
        displayIsoDates = allSortedDates.slice(-20);
      } else if (rangeVal === 'LAST_35') {
        displayIsoDates = allSortedDates.slice(-35);
      } else {
        displayIsoDates = allSortedDates;
      }
      labels = displayIsoDates.map(iso => {
        const parts = iso.split('-');
        return `${parseInt(parts[2], 10)}/${parseInt(parts[1], 10)}`;
      });
    }

    const palette = ['#4ade80', '#38bdf8', '#fb7185', '#a78bfa', '#fbbf24', '#34d399', '#818cf8', '#f472b6', '#22d3ee', '#cbd5e1'];
    const sortedLiquidadores = Array.from(liquidadoresSet).sort();

    // Verificar si el liquidador resaltado sigue activo en este conjunto
    if (this.highlightedLiquidador && !sortedLiquidadores.includes(this.highlightedLiquidador)) {
      this.highlightedLiquidador = null;
    }

    let grandTotalInRange = 0;
    const rawDatasets = sortedLiquidadores.map((liq, idx) => {
      const data = displayIsoDates.map(key => {
        if (isGroupedByWeeks) {
          return (weeksMap[key] && weeksMap[key].liqCounts[liq]) ? weeksMap[key].liqCounts[liq] : 0;
        }
        return (dateLiqCounts[key] && dateLiqCounts[key][liq]) ? dateLiqCounts[key][liq] : 0;
      });
      const totalLiq = data.reduce((acc, v) => acc + v, 0);
      const maxDayVal = data.length > 0 ? Math.max(...data) : 0;
      const activeDays = data.filter(v => v > 0).length;
      const periodCount = displayIsoDates.length || 1;
      const avgDaily = (totalLiq / periodCount).toFixed(1);
      const avgActiveDay = activeDays > 0 ? (totalLiq / activeDays).toFixed(1) : '0.0';
      grandTotalInRange += totalLiq;
      const baseColor = LIQ_COLORS[liq] || palette[idx % palette.length];

      const isHighlighted = this.highlightedLiquidador === liq;
      const isDimmed = Boolean(this.highlightedLiquidador && this.highlightedLiquidador !== liq);

      const strokeColor = isDimmed ? this.hexToRgba(baseColor, 0.16) : baseColor;
      const fillColor = isHighlighted ? this.hexToRgba(baseColor, 0.14) : strokeColor;

      return {
        label: `${liq} (${totalLiq})`,
        rawEntityName: liq,
        baseColor,
        totalLiq,
        maxDayVal,
        activeDays,
        avgDaily,
        avgActiveDay,
        isHighlighted,
        isDimmed,
        data,
        borderColor: strokeColor,
        backgroundColor: fillColor,
        borderWidth: isHighlighted ? 4.5 : (isDimmed ? 1.4 : 2.5),
        pointRadius: isHighlighted ? 6 : (isDimmed ? 2 : 4),
        pointHoverRadius: 7,
        pointBackgroundColor: isHighlighted ? baseColor : this.getThemeTokens().pointBg,
        pointBorderColor: strokeColor,
        pointBorderWidth: isHighlighted ? 2.5 : 2,
        tension: 0.2,
        fill: isHighlighted,
        order: isHighlighted ? 0 : 1
      };
    }).filter(ds => ds.totalLiq > 0 || sortedLiquidadores.length <= 6);

    const t = this.getThemeTokens();
    const badgeEl = document.getElementById('badgeDailyLiqTotal');
    if (badgeEl) {
      const unitLabel = isGroupedByWeeks ? 'semanas' : 'días';
      badgeEl.textContent = `${grandTotalInRange.toLocaleString('es-PE')} avances en ${displayIsoDates.length} ${unitLabel}`;
    }

    const bannerContainer = document.getElementById('highlightedLiqBanner');
    if (bannerContainer) {
      const pillsHtml = rawDatasets.map(ds => {
        const active = ds.isHighlighted;
        const bg = active ? ds.baseColor : 'var(--surface-subtle)';
        const color = active ? t.tagText : 'var(--tx-primary)';
        const border = active ? `1.5px solid ${ds.baseColor}` : `1px solid ${this.hexToRgba(ds.baseColor, 0.50)}`;
        return `
          <button type="button"
                  onclick="LiquidacionesApp.toggleHighlightLiquidador('${ds.rawEntityName}')"
                  style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:${bg};color:${color};border:${border};font-size:0.72rem;font-weight:700;cursor:pointer;transition:all 0.15s;box-shadow:${active ? '0 0 12px ' + this.hexToRgba(ds.baseColor, 0.35) : 'none'};">
            <span style="width:8px;height:8px;border-radius:50%;background:${active ? t.tagText : ds.baseColor};display:inline-block;"></span>
            <span>${ds.rawEntityName}</span>
            <span style="opacity:0.85;font-size:0.69rem;">(${ds.totalLiq})</span>
          </button>
        `;
      }).join('');

      let activeDetailHtml = '';
      if (this.highlightedLiquidador) {
        const selDs = rawDatasets.find(d => d.rawEntityName === this.highlightedLiquidador);
        if (selDs) {
          activeDetailHtml = `
            <div style="margin-top:8px;padding:8px 14px;background:${this.hexToRgba(selDs.baseColor, 0.12)};border:1px solid ${selDs.baseColor};border-left:4px solid ${selDs.baseColor};border-radius:9px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:0.79rem;">
                <span style="background:${selDs.baseColor};color:${t.tagText};padding:3px 10px;border-radius:6px;font-weight:800;letter-spacing:0.3px;">
                  <i class="fa fa-user-check"></i> LIQUIDADOR RESALTADO: ${selDs.rawEntityName}
                </span>
                <span style="color:var(--tx-primary);font-weight:600;">
                  Total en periodo: <strong style="color:${selDs.baseColor};font-size:0.88rem;">${selDs.totalLiq} avances</strong>
                </span>
                <span style="color:var(--border-subtle);">|</span>
                <span style="color:var(--tx-primary);font-weight:600;">
                  Promedio diario: <strong style="color:${selDs.baseColor};font-size:0.88rem;">${selDs.avgDaily} / ${isGroupedByWeeks ? 'sem' : 'día'}</strong>
                </span>
                <span style="color:var(--border-subtle);">|</span>
                <span style="color:var(--tx-secondary);font-weight:500;">
                  Pico máximo: <strong style="color:var(--tx-primary);">${selDs.maxDayVal} hitos</strong>
                </span>
                <span style="color:var(--border-subtle);">|</span>
                <span style="color:var(--tx-secondary);font-weight:500;">
                  Periodos con avance: <strong style="color:var(--tx-primary);">${selDs.activeDays} de ${displayIsoDates.length}</strong>
                </span>
              </div>
              <button type="button" class="btn btn-light btn-sm" onclick="LiquidacionesApp.toggleHighlightLiquidador(null)" style="padding:3px 10px;font-size:0.71rem;color:var(--tx-rose);border-color:var(--border-rose);">
                <i class="fa fa-eye"></i> Mostrar todos
              </button>
            </div>
          `;
        }
      }

      bannerContainer.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:0.7rem;font-weight:600;color:var(--winet-text-muted);text-transform:uppercase;margin-right:2px;">
            <i class="fa fa-hand-pointer" style="color:var(--tx-brand);"></i> Clic para resaltar:
          </span>
          ${pillsHtml}
        </div>
        ${activeDetailHtml}
      `;
    }

    const avgCardsContainer = document.getElementById('liqDailyAvgCardsContainer');
    if (avgCardsContainer) {
      const unitShort = isGroupedByWeeks ? 'sem' : 'día';
      const unitPlural = isGroupedByWeeks ? 'semanas' : 'días';
      const numPeriods = displayIsoDates.length || 1;

      const cardsHtml = rawDatasets.map(ds => {
        const active = ds.isHighlighted;
        const cardBg = active ? this.hexToRgba(ds.baseColor, 0.14) : 'var(--surface-inset)';
        const cardBorder = active ? `1.5px solid ${ds.baseColor}` : '1px solid var(--border-subtle)';

        return `
          <div onclick="LiquidacionesApp.toggleHighlightLiquidador('${ds.rawEntityName}')"
               title="Clic para resaltar la línea de ${ds.rawEntityName}"
               style="background:${cardBg};border:${cardBorder};border-left:3px solid ${ds.baseColor};border-radius:10px;padding:9px 12px;cursor:pointer;transition:all 0.15s;display:flex;flex-direction:column;justify-content:space-between;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
              <strong style="font-size:0.75rem;color:var(--tx-primary);display:flex;align-items:center;gap:5px;">
                <span style="width:7px;height:7px;border-radius:50%;background:${ds.baseColor};display:inline-block;"></span>
                ${ds.rawEntityName}
              </strong>
              <span style="font-size:0.62rem;font-weight:700;background:${this.hexToRgba(ds.baseColor, 0.16)};color:${ds.baseColor};padding:1px 6px;border-radius:99px;">
                PROM. DIARIO
              </span>
            </div>
            <div style="display:flex;align-items:baseline;gap:6px;margin:2px 0;">
              <span style="font-size:1.35rem;font-weight:400;color:${ds.baseColor};line-height:1.1;">
                ${ds.avgDaily}
              </span>
              <span style="font-size:0.7rem;font-weight:500;color:var(--winet-text-muted);">
                avances / ${unitShort}
              </span>
            </div>
            <div style="font-size:0.67rem;color:var(--winet-text-muted);margin-top:2px;display:flex;justify-content:space-between;gap:4px;">
              <span>Total: <strong style="color:var(--tx-primary);">${ds.totalLiq}</strong> (${numPeriods} ${unitPlural})</span>
              <span>Pico: <strong style="color:var(--tx-primary);">${ds.maxDayVal}</strong></span>
            </div>
          </div>
        `;
      }).join('');

      avgCardsContainer.innerHTML = `
        <div style="font-size:0.7rem;font-weight:600;color:var(--winet-text-muted);text-transform:uppercase;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <span><i class="fa fa-tachometer-alt" style="color:var(--tx-brand);margin-right:4px;"></i> Promedio de Avance Diario por Liquidador (en los ${numPeriods} ${unitPlural} visualizados):</span>
          <span style="font-size:0.68rem;color:var(--winet-text-light);text-transform:none;font-weight:500;">Clic en cualquier recuadro para resaltar su línea</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(175px, 1fr));gap:10px;">
          ${cardsHtml}
        </div>
      `;
    }

    const snapshotBox = document.getElementById('liqDaySnapshotBox');
    if (snapshotBox) {
      const globalFechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
      const latestValidDisplayDate = [...displayIsoDates].reverse().find(d => isGroupedByWeeks || d <= todayIso) || '';
      const latestValidAllDate = [...allSortedDates].reverse().find(d => d <= todayIso) || '';
      const targetDayKey = (!isGroupedByWeeks && globalFechaVal && dateLiqCounts[globalFechaVal])
        ? globalFechaVal
        : (!isGroupedByWeeks && dateLiqCounts[todayIso]
            ? todayIso
            : (latestValidDisplayDate || latestValidAllDate || ''));

      const dayCountsObj = isGroupedByWeeks
        ? (weeksMap[targetDayKey]?.liqCounts || {})
        : (dateLiqCounts[targetDayKey] || {});

      let dayLabelDisplay = targetDayKey;
      if (isGroupedByWeeks && weeksMap[targetDayKey]) {
        dayLabelDisplay = weeksMap[targetDayKey].shortLabel;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(targetDayKey)) {
        const parts = targetDayKey.split('-');
        const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        const dayNamesShort = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        dayLabelDisplay = `${dayNamesShort[dt.getDay()]} ${parts[2]}/${parts[1]}/${parts[0]}`;
      }

      const dayRows = sortedLiquidadores.map((liq, idx) => {
        const count = dayCountsObj[liq] || 0;
        const baseColor = LIQ_COLORS[liq] || palette[idx % palette.length];
        return {
          liquidador: liq,
          count,
          color: baseColor,
          isHighlighted: this.highlightedLiquidador === liq
        };
      }).sort((a, b) => b.count - a.count || a.liquidador.localeCompare(b.liquidador));

      const totalDayAvance = dayRows.reduce((acc, r) => acc + r.count, 0);
      const maxSingleLiq = dayRows.length > 0 ? Math.max(1, dayRows[0].count) : 1;

      const dayRowsHtml = dayRows.map(r => {
        const barPct = Math.round((r.count / maxSingleLiq) * 100);
        const rowBg = r.isHighlighted ? this.hexToRgba(r.color, 0.16) : (r.count > 0 ? 'var(--surface-subtle)' : 'transparent');
        const rowBorder = r.isHighlighted ? `1px solid ${r.color}` : '1px solid var(--border-subtle)';

        return `
          <div onclick="LiquidacionesApp.toggleHighlightLiquidador('${r.liquidador}')"
               title="Clic para resaltar a ${r.liquidador} (${r.count} avances)"
               style="background:${rowBg};border:${rowBorder};border-left:3px solid ${r.color};border-radius:7px;padding:5px 8px;cursor:pointer;opacity:${r.count > 0 ? '1' : '0.48'};transition:all 0.12s;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:0.72rem;font-weight:600;color:var(--tx-primary);display:flex;align-items:center;gap:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                <span style="width:7px;height:7px;border-radius:50%;background:${r.color};display:inline-block;flex-shrink:0;"></span>
                ${r.liquidador}
              </span>
              <span style="background:${r.count > 0 ? r.color : 'var(--surface-subtle)'};color:${r.count > 0 ? t.tagText : 'var(--tx-muted)'};font-size:0.72rem;font-weight:800;padding:1px 7px;border-radius:99px;min-width:26px;text-align:center;">
                ${r.count}
              </span>
            </div>
            ${r.count > 0 ? `
              <div style="margin-top:4px;height:3px;background:var(--border-subtle);border-radius:99px;overflow:hidden;">
                <div style="width:${barPct}%;height:100%;background:${r.color};"></div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      snapshotBox.innerHTML = `
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:8px;padding-bottom:7px;border-bottom:1px solid var(--border-subtle);">
            <strong style="font-size:0.74rem;color:var(--tx-brand);text-transform:uppercase;display:flex;align-items:center;gap:5px;">
              <i class="fa fa-calendar-day"></i> Avance del Día
            </strong>
            <span style="background:var(--surface-green-strong);color:var(--tx-brand);border:1px solid var(--border-green);font-size:0.68rem;font-weight:700;padding:2px 8px;border-radius:6px;">
              ${dayLabelDisplay}
            </span>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;max-height:335px;overflow-y:auto;padding-right:2px;">
            ${dayRowsHtml || '<div style="text-align:center;color:var(--winet-text-muted);font-size:0.74rem;padding:16px 0;">Sin registros</div>'}
          </div>
        </div>
        <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;">
          <strong style="color:var(--tx-secondary);">TOTAL DEL DÍA:</strong>
          <span style="background:#005B0F;border:1px solid var(--border-green);color:#ffffff;font-weight:700;font-size:0.8rem;padding:3px 12px;border-radius:99px;">
            ${totalDayAvance} avances
          </span>
        </div>
      `;
    }

    const linePointLabelsPlugin = {
      id: 'linePointLabels_chartDailyLiquidadorTotal',
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        ctx.save();
        chart.data.datasets.forEach((dataset, dsIdx) => {
          if (dataset.label === 'Sin registros' || dataset.isDimmed) return;
          const meta = chart.getDatasetMeta(dsIdx);
          if (!meta || meta.hidden) return;

          let peakPt = null;
          let peakVal = -1;

          meta.data.forEach((pt, ptIdx) => {
            const val = dataset.data[ptIdx];
            if (!val || val <= 0 || !pt) return;

            if (val > peakVal) {
              peakVal = val;
              peakPt = pt;
            }

            const fontSize = dataset.isHighlighted ? 11 : 9.5;
            ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            const yPos = Math.max(14, pt.y - (dataset.isHighlighted ? 7 : 5));

            ctx.lineWidth = 3;
            ctx.strokeStyle = t.labelStroke;
            ctx.strokeText(String(val), pt.x, yPos);
            ctx.fillStyle = dataset.baseColor || t.tooltipTitle;
            ctx.fillText(String(val), pt.x, yPos);
          });

          if (dataset.isHighlighted && peakPt && peakVal > 0) {
            const tagText = `★ ${dataset.rawEntityName} (${dataset.totalLiq} avances)`;
            ctx.font = '700 10.5px Inter, system-ui, sans-serif';
            const tw = ctx.measureText(tagText).width + 14;
            const th = 20;
            const tx = Math.min(Math.max(peakPt.x - tw / 2, 10), chart.width - tw - 10);
            const ty = Math.max(4, peakPt.y - 36);

            ctx.fillStyle = dataset.baseColor || '#005B0F';
            ctx.beginPath();
            if (ctx.roundRect) {
              ctx.roundRect(tx, ty, tw, th, 5);
            } else {
              ctx.rect(tx, ty, tw, th);
            }
            ctx.fill();

            ctx.fillStyle = t.tagText;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(tagText, tx + tw / 2, ty + th / 2);
          }
        });
        ctx.restore();
      }
    };

    const ctx = canvas.getContext('2d');
    this.chartInstances['chartDailyLiquidadorTotal'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels.length > 0 ? labels : ['Sin datos'],
        datasets: rawDatasets.length > 0 ? rawDatasets : [{ label: 'Sin registros', data: [0], borderColor: '#64748b', backgroundColor: '#64748b' }]
      },
      plugins: [linePointLabelsPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'nearest', intersect: false },
        onClick: (evt, elements, chart) => {
          const nearest = chart.getElementsAtEventForMode(evt, 'nearest', { intersect: false }, true);
          if (nearest && nearest.length > 0) {
            const hit = nearest[0];
            const ds = chart.data.datasets[hit.datasetIndex];
            if (ds && ds.rawEntityName) {
              this.toggleHighlightLiquidador(ds.rawEntityName);
            }
            if (!isGroupedByWeeks) {
              const clickedIso = displayIsoDates[hit.index];
              if (clickedIso && ds && ds.data[hit.index] > 0) {
                this.selectQuickDate(clickedIso);
              }
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'nearest',
            intersect: false,
            backgroundColor: t.tooltipBg,
            titleColor: t.tooltipTitle,
            bodyColor: t.tooltipBody,
            borderColor: t.tooltipBorder,
            borderWidth: 1,
            cornerRadius: 10,
            padding: 10,
            callbacks: {
              title: (items) => {
                if (!items || !items.length) return '';
                const it = items[0];
                const ds = it.dataset;
                const idx = it.dataIndex;
                const key = displayIsoDates[idx] || '';
                if (isGroupedByWeeks && weeksMap[key]) {
                  return `${ds.rawEntityName || ds.label} — ${weeksMap[key].label}`;
                }
                const parts = key.split('-');
                const dmy = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : it.label;
                return `Liquidador: ${ds.rawEntityName || ds.label} • Fecha: ${dmy}`;
              },
              label: (item) => {
                const ds = item.dataset;
                return ` ${ds.rawEntityName}: ${item.parsed.y} avances en este día (Total periodo: ${ds.totalLiq})`;
              },
              footer: () => 'Haga clic en la línea para resaltar a este liquidador'
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: isGroupedByWeeks ? 'Semanas' : 'Diario (Días)',
              color: t.tickColor,
              font: { size: 11, weight: '600', family: 'Inter' }
            },
            grid: { color: t.gridSubtle },
            ticks: { font: { size: 10, weight: '500' }, color: t.tickColor }
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Total Avance Liquidador',
              color: t.yTitleBrand,
              font: { size: 11, weight: '600', family: 'Inter' }
            },
            grid: { color: t.gridColor },
            ticks: { precision: 0, font: { size: 10, weight: '500' }, color: t.tickColor }
          }
        }
      }
    });
  },

  /* ==================== SCOREBOARDS POR RESPONSABILIDAD ==================== */
  renderScoreboards() {
    const container = document.getElementById('scoreboardDynamicContainer');
    if (!container) return;

    const role = this.currentScoreboardRole;
    if (role === 'LIQUIDADOR') {
      this.renderLiquidadorScoreboard(container);
    } else if (role === 'CONTRATA') {
      this.renderContrataScoreboard(container);
    } else if (role === 'SUPERVISOR') {
      this.renderSupervisorScoreboard(container);
    } else if (role === 'CONSOLIDADO') {
      this.renderConsolidadoRolesScoreboard(container);
    }
  },

  renderLiquidadorScoreboard(container) {
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    const sourceList = fechaVal ? this.liqFilteredPredios : this.predios;

    const liqSet = new Set();
    this.predios.forEach(p => { if (p.liquidador) liqSet.add(p.liquidador); });

    const stats = {};
    liqSet.forEach(l => {
      stats[l] = { liquidador: l, r: 0, t: 0, v: 0, w: 0, x: 0, y: 0, aa: 0, total: 0, monto: 0 };
    });

    sourceList.forEach(p => {
      const l = p.liquidador || 'SIN ASIGNAR';
      if (!stats[l]) stats[l] = { liquidador: l, r: 0, t: 0, v: 0, w: 0, x: 0, y: 0, aa: 0, total: 0, monto: 0 };

      let predioMatched = 0;
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'R'), fechaVal)) { stats[l].r++; predioMatched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'T'), fechaVal)) { stats[l].t++; predioMatched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'V'), fechaVal)) { stats[l].v++; predioMatched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'W'), fechaVal)) { stats[l].w++; predioMatched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'X'), fechaVal)) { stats[l].x++; predioMatched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'Y'), fechaVal)) { stats[l].y++; predioMatched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'AA'), fechaVal)) { stats[l].aa++; predioMatched++; }

      if (predioMatched > 0) {
        stats[l].monto += (p.monto_s || 3500);
      }
    });

    const rows = Object.values(stats).map(s => {
      s.total = s.r + s.t + s.v + s.w + s.x + s.y + s.aa;
      return s;
    }).sort((a, b) => b.total - a.total);

    let grandR = 0, grandT = 0, grandV = 0, grandW = 0, grandX = 0, grandY = 0, grandAA = 0, grandTotal = 0, grandMonto = 0;
    let bodyHtml = '';

    rows.forEach(st => {
      if (fechaVal && st.total === 0) return;
      grandR += st.r;
      grandT += st.t;
      grandV += st.v;
      grandW += st.w;
      grandX += st.x;
      grandY += st.y;
      grandAA += st.aa;
      grandTotal += st.total;
      grandMonto += st.monto;

      bodyHtml += `
        <tr>
          <td>
            <strong style="color:var(--tx-brand);font-size:0.84rem;">
              <i class="fa fa-user-check" style="margin-right:6px;color:var(--tx-brand-soft);"></i>${st.liquidador}
            </strong>
          </td>
          <td style="text-align:center;font-weight:700;color:${st.r > 0 ? 'var(--tx-rose)' : 'var(--tx-zero)'};">${st.r}</td>
          <td style="text-align:center;font-weight:700;color:${st.t > 0 ? 'var(--tx-violet)' : 'var(--tx-zero)'};">${st.t}</td>
          <td style="text-align:center;font-weight:700;color:${st.v > 0 ? 'var(--tx-amber)' : 'var(--tx-zero)'};">${st.v}</td>
          <td style="text-align:center;font-weight:700;color:${st.w > 0 ? 'var(--tx-teal)' : 'var(--tx-zero)'};">${st.w}</td>
          <td style="text-align:center;font-weight:700;color:${st.x > 0 ? 'var(--tx-violet)' : 'var(--tx-zero)'};">${st.x}</td>
          <td style="text-align:center;font-weight:700;color:${st.y > 0 ? 'var(--tx-orange)' : 'var(--tx-zero)'};">${st.y}</td>
          <td style="text-align:center;font-weight:700;color:${st.aa > 0 ? 'var(--tx-brand)' : 'var(--tx-zero)'};">${st.aa}</td>
          <td style="text-align:center;background:var(--surface-green-tint);">
            <span style="display:inline-block;padding:3px 12px;background:var(--surface-green-strong);color:var(--tx-brand);border:1px solid var(--border-green);border-radius:var(--radius-pill);font-weight:700;font-size:0.92rem;">
              ${st.total}
            </span>
          </td>
          <td style="text-align:right;font-weight:600;color:var(--tx-brand);">
            S/ ${st.monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    });

    if (!bodyHtml) {
      bodyHtml = `<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--winet-text-muted);">Sin avances de liquidador para la fecha seleccionada.</td></tr>`;
    } else {
      bodyHtml += `
        <tr style="background:var(--surface-green-tint);border-top:2px solid var(--border-green);font-weight:700;">
          <td><strong style="color:var(--tx-primary);">TOTAL CONSOLIDADO LIQUIDADORES</strong></td>
          <td style="text-align:center;color:var(--tx-rose);">${grandR}</td>
          <td style="text-align:center;color:var(--tx-violet);">${grandT}</td>
          <td style="text-align:center;color:var(--tx-amber);">${grandV}</td>
          <td style="text-align:center;color:var(--tx-teal);">${grandW}</td>
          <td style="text-align:center;color:var(--tx-violet);">${grandX}</td>
          <td style="text-align:center;color:var(--tx-orange);">${grandY}</td>
          <td style="text-align:center;color:var(--tx-brand);">${grandAA}</td>
          <td style="text-align:center;background:var(--surface-green-strong);color:var(--tx-brand);font-size:1rem;"><strong>${grandTotal}</strong></td>
          <td style="text-align:right;color:var(--tx-brand);font-size:0.9rem;">
            S/ ${grandMonto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    }

    container.innerHTML = `
      <table class="winet-table" style="font-size:0.79rem;">
        <thead>
          <tr>
            <th>Liquidador</th>
            <th style="text-align:center;" title="[Col R] Fecha Observación 1"><i class="fa fa-search" style="color:var(--tx-rose);"></i> R: Obs 1</th>
            <th style="text-align:center;" title="[Col T] Fecha Firma Liquidador"><i class="fa fa-signature" style="color:var(--tx-violet);"></i> T: Firma Liq</th>
            <th style="text-align:center;" title="[Col V] Fecha Envio Acta GIS"><i class="fa fa-paper-plane" style="color:var(--tx-amber);"></i> V: Envío GIS</th>
            <th style="text-align:center;" title="[Col W] Nro Ficha Resumen"><i class="fa fa-hashtag" style="color:var(--tx-teal);"></i> W: Nro FR</th>
            <th style="text-align:center;" title="[Col X] Fecha Carga FR y Acta GIS"><i class="fa fa-map-marked-alt" style="color:var(--tx-violet);"></i> X: Carga FR/GIS</th>
            <th style="text-align:center;" title="[Col Y] Fecha Obs Ficha Resumen"><i class="fa fa-glasses" style="color:var(--tx-orange);"></i> Y: Obs FR</th>
            <th style="text-align:center;" title="[Col AA] Fecha Envio Acta y FR Control Adm"><i class="fa fa-check-double" style="color:var(--tx-brand);"></i> AA: Ctrl Adm</th>
            <th style="text-align:center;background:var(--surface-green-strong);color:var(--tx-brand);font-weight:700;"><i class="fa fa-bolt"></i> TOTAL AVANCES LIQUIDADOR</th>
            <th style="text-align:right;">Valorización Gestionada</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>
    `;
  },

  renderContrataScoreboard(container) {
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    const sourceList = fechaVal ? this.liqFilteredPredios : this.predios;

    const stats = {};
    CONTRATAS_OFICIALES.forEach(c => {
      stats[c.nombre] = { contrata: c.nombre, totalPredios: 0, q: 0, s: 0, total: 0, monto: 0 };
    });

    // Contar cartera total por contrata
    this.predios.forEach(p => {
      const c = p.contrata;
      if (stats[c]) stats[c].totalPredios++;
    });

    sourceList.forEach(p => {
      const c = p.contrata;
      if (!stats[c]) stats[c] = { contrata: c, totalPredios: 0, q: 0, s: 0, total: 0, monto: 0 };

      let matched = 0;
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(col => col.col === 'Q'), fechaVal)) { stats[c].q++; matched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(col => col.col === 'S'), fechaVal)) { stats[c].s++; matched++; }

      if (matched > 0) stats[c].monto += (p.monto_s || 3500);
    });

    const rows = Object.values(stats).map(s => {
      s.total = s.q + s.s;
      s.pctQ = s.totalPredios > 0 ? ((s.q / s.totalPredios) * 100).toFixed(1) : 0;
      return s;
    }).sort((a, b) => b.total - a.total);

    let grandPredios = 0, grandQ = 0, grandS = 0, grandTotal = 0, grandMonto = 0;
    let bodyHtml = '';

    rows.forEach(st => {
      if (fechaVal && st.total === 0) return;
      grandPredios += st.totalPredios;
      grandQ += st.q;
      grandS += st.s;
      grandTotal += st.total;
      grandMonto += st.monto;

      bodyHtml += `
        <tr>
          <td>
            <strong style="color:var(--tx-primary);font-size:0.84rem;">
              <i class="fa fa-hard-hat" style="margin-right:6px;color:var(--tx-brand);"></i>${st.contrata}
            </strong>
          </td>
          <td style="text-align:center;font-weight:600;color:var(--winet-text-muted);">${st.totalPredios}</td>
          <td style="text-align:center;font-weight:700;color:${st.q > 0 ? 'var(--tx-brand)' : 'var(--tx-zero)'};">${st.q}</td>
          <td style="text-align:center;font-weight:700;color:${st.s > 0 ? 'var(--tx-brand-soft)' : 'var(--tx-zero)'};">${st.s}</td>
          <td style="text-align:center;background:var(--surface-green-tint);">
            <span style="display:inline-block;padding:3px 12px;background:var(--surface-green-strong);color:var(--tx-brand);border:1px solid var(--border-green);border-radius:var(--radius-pill);font-weight:700;font-size:0.92rem;">
              ${st.total}
            </span>
          </td>
          <td style="text-align:center;">
            <span style="font-weight:700;color:${st.pctQ >= 80 ? 'var(--tx-brand)' : st.pctQ >= 50 ? 'var(--tx-amber)' : 'var(--tx-rose)'};">
              ${st.pctQ}%
            </span>
          </td>
          <td style="text-align:right;font-weight:600;color:var(--tx-brand);">
            S/ ${st.monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    });

    const grandPct = grandPredios > 0 ? ((grandQ / grandPredios) * 100).toFixed(1) : 0;
    bodyHtml += `
      <tr style="background:var(--surface-green-tint);border-top:2px solid var(--border-green);font-weight:700;">
        <td><strong style="color:var(--tx-primary);">TOTAL CONSOLIDADO CONTRATAS</strong></td>
        <td style="text-align:center;color:var(--tx-secondary);">${grandPredios}</td>
        <td style="text-align:center;color:var(--tx-brand);">${grandQ}</td>
        <td style="text-align:center;color:var(--tx-brand-soft);">${grandS}</td>
        <td style="text-align:center;background:var(--surface-green-strong);color:var(--tx-brand);font-size:1rem;"><strong>${grandTotal}</strong></td>
        <td style="text-align:center;color:var(--tx-brand);"><strong>${grandPct}%</strong></td>
        <td style="text-align:right;color:var(--tx-brand);font-size:0.9rem;">
          S/ ${grandMonto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </td>
      </tr>
    `;

    container.innerHTML = `
      <table class="winet-table" style="font-size:0.79rem;">
        <thead>
          <tr>
            <th>Contratista</th>
            <th style="text-align:center;">Cartera Total</th>
            <th style="text-align:center;" title="[Col Q] Fecha Carga Entregables"><i class="fa fa-file-upload" style="color:var(--tx-brand);"></i> Q: Carga Entregables</th>
            <th style="text-align:center;" title="[Col S] Fecha Subsanación 1"><i class="fa fa-tools" style="color:var(--tx-brand-soft);"></i> S: Subsanación 1</th>
            <th style="text-align:center;background:var(--surface-green-strong);color:var(--tx-brand);font-weight:700;"><i class="fa fa-bolt"></i> TOTAL AVANCES CONTRATA</th>
            <th style="text-align:center;">% Entregables Cargados</th>
            <th style="text-align:right;">Valorización Asociada</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>
    `;
  },

  renderSupervisorScoreboard(container) {
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    const sourceList = fechaVal ? this.liqFilteredPredios : this.predios;

    const supSet = new Set();
    this.predios.forEach(p => { if (p.supervisor) supSet.add(p.supervisor); });

    const stats = {};
    supSet.forEach(s => {
      stats[s] = { supervisor: s, totalPredios: 0, u: 0, z: 0, total: 0, monto: 0 };
    });

    this.predios.forEach(p => {
      const s = p.supervisor;
      if (stats[s]) stats[s].totalPredios++;
    });

    sourceList.forEach(p => {
      const s = p.supervisor || 'SIN ASIGNAR';
      if (!stats[s]) stats[s] = { supervisor: s, totalPredios: 0, u: 0, z: 0, total: 0, monto: 0 };

      let matched = 0;
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'U'), fechaVal)) { stats[s].u++; matched++; }
      if (this.isCellAvanceOnDate(p, COLUMNAS_AVANCE.find(c => c.col === 'Z'), fechaVal)) { stats[s].z++; matched++; }

      if (matched > 0) stats[s].monto += (p.monto_s || 3500);
    });

    const rows = Object.values(stats).map(s => {
      s.total = s.u + s.z;
      s.pctU = s.totalPredios > 0 ? ((s.u / s.totalPredios) * 100).toFixed(1) : 0;
      return s;
    }).sort((a, b) => b.total - a.total);

    let grandPredios = 0, grandU = 0, grandZ = 0, grandTotal = 0, grandMonto = 0;
    let bodyHtml = '';

    rows.forEach(st => {
      if (fechaVal && st.total === 0) return;
      grandPredios += st.totalPredios;
      grandU += st.u;
      grandZ += st.z;
      grandTotal += st.total;
      grandMonto += st.monto;

      bodyHtml += `
        <tr>
          <td>
            <strong style="color:var(--tx-sky);font-size:0.84rem;">
              <i class="fa fa-user-tie" style="margin-right:6px;color:var(--tx-sky);"></i>${st.supervisor}
            </strong>
          </td>
          <td style="text-align:center;font-weight:600;color:var(--winet-text-muted);">${st.totalPredios}</td>
          <td style="text-align:center;font-weight:700;color:${st.u > 0 ? 'var(--tx-sky)' : 'var(--tx-zero)'};">${st.u}</td>
          <td style="text-align:center;font-weight:700;color:${st.z > 0 ? 'var(--tx-sky)' : 'var(--tx-zero)'};">${st.z}</td>
          <td style="text-align:center;background:var(--surface-sky-tint);">
            <span style="display:inline-block;padding:3px 12px;background:var(--surface-sky-strong);color:var(--tx-sky);border:1px solid var(--tx-sky);border-radius:var(--radius-pill);font-weight:700;font-size:0.92rem;">
              ${st.total}
            </span>
          </td>
          <td style="text-align:center;">
            <span style="font-weight:700;color:${st.pctU >= 80 ? 'var(--tx-brand)' : st.pctU >= 50 ? 'var(--tx-amber)' : 'var(--tx-rose)'};">
              ${st.pctU}%
            </span>
          </td>
          <td style="text-align:right;font-weight:600;color:var(--tx-brand);">
            S/ ${st.monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    });

    const grandPct = grandPredios > 0 ? ((grandU / grandPredios) * 100).toFixed(1) : 0;
    bodyHtml += `
      <tr style="background:var(--surface-sky-tint);border-top:2px solid var(--tx-sky);font-weight:700;">
        <td><strong style="color:var(--tx-primary);">TOTAL CONSOLIDADO SUPERVISORES</strong></td>
        <td style="text-align:center;color:var(--tx-secondary);">${grandPredios}</td>
        <td style="text-align:center;color:var(--tx-sky);">${grandU}</td>
        <td style="text-align:center;color:var(--tx-sky);">${grandZ}</td>
        <td style="text-align:center;background:var(--surface-sky-strong);color:var(--tx-sky);font-size:1rem;"><strong>${grandTotal}</strong></td>
        <td style="text-align:center;color:var(--tx-sky);"><strong>${grandPct}%</strong></td>
        <td style="text-align:right;color:var(--tx-brand);font-size:0.9rem;">
          S/ ${grandMonto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </td>
      </tr>
    `;

    container.innerHTML = `
      <table class="winet-table" style="font-size:0.79rem;">
        <thead>
          <tr>
            <th>Supervisor</th>
            <th style="text-align:center;">Cartera Asignada</th>
            <th style="text-align:center;" title="[Col U] Fecha Firma Supervisor"><i class="fa fa-signature" style="color:var(--tx-sky);"></i> U: Firma Supervisor</th>
            <th style="text-align:center;" title="[Col Z] Fecha Sub Ficha Resumen"><i class="fa fa-clipboard-check" style="color:var(--tx-sky);"></i> Z: Sub Ficha Resumen</th>
            <th style="text-align:center;background:var(--surface-sky-tint);color:var(--tx-sky);font-weight:700;"><i class="fa fa-bolt"></i> TOTAL AVANCES SUPERVISOR</th>
            <th style="text-align:center;">% Visado Técnico</th>
            <th style="text-align:right;">Valorización Supervisada</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>
    `;
  },

  renderConsolidadoRolesScoreboard(container) {
    const list = this.liqFilteredPredios;
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();

    let cContrata = 0, cSup = 0, cLiq = 0;
    list.forEach(p => {
      COLUMNAS_AVANCE.forEach(c => {
        if (this.isCellAvanceOnDate(p, c, fechaVal)) {
          if (c.responsable === 'CONTRATA') cContrata++;
          else if (c.responsable === 'SUPERVISOR') cSup++;
          else if (c.responsable === 'LIQUIDADOR') cLiq++;
        }
      });
    });

    const potContrata = list.length * 2;
    const potSup = list.length * 2;
    const potLiq = list.length * 7;
    const grandTotal = cContrata + cSup + cLiq;
    const grandPotential = list.length * 11;

    container.innerHTML = `
      <table class="winet-table" style="font-size:0.82rem;">
        <thead>
          <tr>
            <th>Rol Responsable</th>
            <th style="text-align:center;">Columnas Asignadas</th>
            <th style="text-align:center;">Total Celdas con Avance</th>
            <th style="text-align:center;">Promedio Hitos / Predio</th>
            <th style="text-align:center;">% Avance sobre Meta</th>
            <th style="text-align:center;">Estado Operativo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong style="color:var(--tx-brand);font-size:0.88rem;">
                <span class="role-badge-tag contrata" style="margin-right:8px;">CONTRATA</span>Empresas Contratistas
              </strong>
            </td>
            <td style="text-align:center;font-weight:600;">Cols Q, S (2 Columnas)</td>
            <td style="text-align:center;font-weight:700;color:var(--tx-brand);font-size:0.98rem;">${cContrata.toLocaleString('es-PE')}</td>
            <td style="text-align:center;font-weight:600;">${list.length > 0 ? (cContrata / list.length).toFixed(2) : 0} / 2.0</td>
            <td style="text-align:center;font-weight:700;color:var(--tx-brand);">
              ${potContrata > 0 ? ((cContrata / potContrata) * 100).toFixed(1) : 0}%
            </td>
            <td style="text-align:center;"><span class="badge badge-liquidado">ACTIVO</span></td>
          </tr>
          <tr>
            <td>
              <strong style="color:var(--tx-sky);font-size:0.88rem;">
                <span class="role-badge-tag supervisor" style="margin-right:8px;">SUPERVISOR</span>Supervisión Interna WINET
              </strong>
            </td>
            <td style="text-align:center;font-weight:600;">Cols U, Z (2 Columnas)</td>
            <td style="text-align:center;font-weight:700;color:var(--tx-sky);font-size:0.98rem;">${cSup.toLocaleString('es-PE')}</td>
            <td style="text-align:center;font-weight:600;">${list.length > 0 ? (cSup / list.length).toFixed(2) : 0} / 2.0</td>
            <td style="text-align:center;font-weight:700;color:var(--tx-sky);">
              ${potSup > 0 ? ((cSup / potSup) * 100).toFixed(1) : 0}%
            </td>
            <td style="text-align:center;"><span class="badge badge-liquidado">ACTIVO</span></td>
          </tr>
          <tr>
            <td>
              <strong style="color:var(--tx-primary);font-size:0.88rem;">
                <span class="role-badge-tag liquidador" style="margin-right:8px;">LIQUIDADOR</span>Equipo Técnico de Liquidación
              </strong>
            </td>
            <td style="text-align:center;font-weight:600;">Cols R, T, V, W, X, Y, AA (7 Columnas)</td>
            <td style="text-align:center;font-weight:700;color:var(--tx-primary);font-size:0.98rem;">${cLiq.toLocaleString('es-PE')}</td>
            <td style="text-align:center;font-weight:600;">${list.length > 0 ? (cLiq / list.length).toFixed(2) : 0} / 7.0</td>
            <td style="text-align:center;font-weight:700;color:var(--tx-primary);">
              ${potLiq > 0 ? ((cLiq / potLiq) * 100).toFixed(1) : 0}%
            </td>
            <td style="text-align:center;"><span class="badge badge-liquidado">ACTIVO</span></td>
          </tr>
          <tr style="background:var(--surface-green-tint);border-top:2px solid var(--border-green);font-weight:700;">
            <td><strong style="color:var(--tx-primary);">GRAN TOTAL DEL PROCESO DE LIQUIDACIÓN</strong></td>
            <td style="text-align:center;">11 Columnas Oficiales (Q a AA)</td>
            <td style="text-align:center;color:var(--tx-brand);font-size:1.1rem;">
              <strong>${grandTotal.toLocaleString('es-PE')}</strong>
            </td>
            <td style="text-align:center;">${list.length > 0 ? (grandTotal / list.length).toFixed(2) : 0} / 11.0</td>
            <td style="text-align:center;color:var(--tx-brand);font-size:1.02rem;">
              <strong>${grandPotential > 0 ? ((grandTotal / grandPotential) * 100).toFixed(1) : 0}%</strong>
            </td>
            <td style="text-align:center;"><span class="badge badge-liquidado">CONSOLIDADO</span></td>
          </tr>
        </tbody>
      </table>
    `;
  },

  /* ==================== ACTUALIZACIÓN IMAGEN 3: GRÁFICOS APILADOS POR COLUMNA ==================== */
  renderAllColumnCharts() {
    COLUMNAS_AVANCE.forEach(c => {
      this.renderStackedColumnChart(c);
    });
    this.filterChartCards(this.currentChartRoleFilter);
  },

  renderStackedColumnChart(colDef) {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById(colDef.chartId);
    if (!canvas) return;

    if (this.chartInstances[colDef.chartId]) {
      this.chartInstances[colDef.chartId].destroy();
    }

    const list = this.liqFilteredPredios;
    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();

    // Filtrar predios que tienen avance en esta columna
    const matching = list.filter(p => this.isCellAvanceOnDate(p, colDef, fechaVal));

    const badgeEl = document.getElementById(colDef.badgeId);
    if (badgeEl) badgeEl.textContent = `${matching.length.toLocaleString('es-PE')} hitos`;

    // Agrupar fechas y entidades según responsable (Contrata, Liquidador, Supervisor)
    const rawDateCounts = {};
    const entitiesSet = new Set();
    const entityKey = colDef.entityKey; // 'contrata', 'supervisor', 'liquidador'

    matching.forEach(p => {
      let rawDate = p[colDef.field] || (colDef.legacyField ? p[colDef.legacyField] : '');
      if (colDef.isCode && (!rawDate || rawDate.length < 8 || !rawDate.startsWith('2026'))) {
        rawDate = p.col_x_carga_fr_acta_gis || p.col_v_envio_acta_gis || p.col_aa_envio_acta_fr_control || '';
      }
      if (!rawDate || rawDate.length < 8) return;

      const entity = p[entityKey] || 'SIN ASIGNAR';
      entitiesSet.add(entity);

      if (!rawDateCounts[rawDate]) rawDateCounts[rawDate] = {};
      rawDateCounts[rawDate][entity] = (rawDateCounts[rawDate][entity] || 0) + 1;
    });

    const sortedIsoDates = Object.keys(rawDateCounts).sort((a, b) => a.localeCompare(b));
    const displayIsoDates = sortedIsoDates.slice(-18);

    const labels = displayIsoDates.map(iso => {
      const parts = iso.split('-');
      return `${parts[2]}/${parts[1]}`;
    });

    const activeEntities = Array.from(entitiesSet).sort();
    const colorsMap = entityKey === 'contrata' ? CONTRATA_COLORS : entityKey === 'supervisor' ? SUP_COLORS : LIQ_COLORS;

    const datasets = activeEntities.map((ent, idx) => {
      const data = displayIsoDates.map(iso => (rawDateCounts[iso] && rawDateCounts[iso][ent]) ? rawDateCounts[iso][ent] : 0);
      const totalEnt = data.reduce((acc, v) => acc + v, 0);
      const color = colorsMap[ent] || ['#22c55e', '#4ade80', '#38bdf8', '#818cf8', '#fb7185', '#fbbf24', '#a78bfa', '#34d399', '#fb923c'][idx % 9];
      return {
        label: `${ent} (${totalEnt})`,
        rawEntityName: ent,
        data: data,
        backgroundColor: color,
        borderRadius: 2,
        stack: 'colStack'
      };
    });

    // Plugin para dibujar el valor/cantidad dentro de cada segmento de color
    const segmentValueLabelsPlugin = {
      id: 'segmentValueLabels_' + colDef.chartId,
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        ctx.save();
        chart.data.datasets.forEach((dataset, dsIdx) => {
          if (dataset.label === 'Sin registros') return;
          const meta = chart.getDatasetMeta(dsIdx);
          if (!meta || meta.hidden) return;

          meta.data.forEach((bar, barIdx) => {
            const val = dataset.data[barIdx];
            if (!val || val <= 0 || !bar) return;

            const segHeight = Math.abs(bar.base - bar.y);
            const barWidth = bar.width || 20;
            const centerX = bar.x;
            const centerY = (bar.y + bar.base) / 2;

            // Determinar texto a mostrar (si la barra es ancha y alta, mostrar también el nombre junto a la cantidad)
            let displayText = String(val);
            if (barWidth >= 140 && segHeight >= 20 && dataset.rawEntityName) {
              displayText = `${dataset.rawEntityName}: ${val}`;
            }

            const fontSize = segHeight >= 18 ? 11 : (segHeight >= 11 ? 9.5 : 8.5);
            ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Pastilla de fondo sutil para máxima legibilidad sobre cualquier color
            const textMetrics = ctx.measureText(displayText);
            const padX = barWidth >= 45 ? 5 : 2;
            const pillW = Math.min(barWidth - 2, textMetrics.width + padX * 2);
            const pillH = Math.min(Math.max(segHeight - 1, 10), fontSize + 4);

            if (segHeight >= 11 && pillW > 8) {
              ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
              ctx.beginPath();
              if (ctx.roundRect) {
                ctx.roundRect(centerX - pillW / 2, centerY - pillH / 2, pillW, pillH, 3);
              } else {
                ctx.rect(centerX - pillW / 2, centerY - pillH / 2, pillW, pillH);
              }
              ctx.fill();
            }

            ctx.lineWidth = 2.5;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
            ctx.strokeText(displayText, centerX, centerY);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(displayText, centerX, centerY);
          });
        });
        ctx.restore();
      }
    };

    const t = this.getThemeTokens();
    const ctx = canvas.getContext('2d');
    this.chartInstances[colDef.chartId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels.length > 0 ? labels : ['Sin datos'],
        datasets: datasets.length > 0 ? datasets : [{ label: 'Sin registros', data: [0], backgroundColor: t.emptyBar }]
      },
      plugins: [segmentValueLabelsPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        onClick: (evt, elements) => {
          if (elements && elements.length > 0) {
            const barIdx = elements[0].index;
            const clickedIso = displayIsoDates[barIdx];
            if (clickedIso) {
              this.selectQuickDate(clickedIso);
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: t.legendColor,
              boxWidth: 9,
              boxHeight: 9,
              font: { size: 9, weight: '600', family: 'Inter' },
              padding: 6
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: t.tooltipBg,
            titleColor: t.tooltipTitle,
            bodyColor: t.tooltipBody,
            borderColor: t.tooltipBorder,
            borderWidth: 1,
            cornerRadius: 8,
            padding: 8
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { size: 8.5 }, color: t.tickColor }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grace: '10%',
            grid: { color: t.gridColor },
            ticks: { precision: 0, font: { size: 8.5 }, color: t.tickColor }
          }
        }
      }
    });
  },

  renderQuickDatesButtons() {
    const container = document.getElementById('liqQuickDatesContainer');
    if (!container) return;

    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();
    const targetCols = colFiltro === 'ALL'
      ? COLUMNAS_FECHAS_SHAREPOINT
      : COLUMNAS_FECHAS_SHAREPOINT.filter(c => c.col === colFiltro);

    const dateCounts = {};
    this.predios.forEach(p => {
      targetCols.forEach(c => {
        const d = p[c.field];
        if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
          dateCounts[d] = (dateCounts[d] || 0) + 1;
        }
      });
    });

    const topDates = Object.entries(dateCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .sort((a, b) => a[0].localeCompare(b[0]));

    const curSelected = document.getElementById('liqSlicerFecha')?.value || '';

    let html = '';
    topDates.forEach(([d, count]) => {
      const parts = d.split('-');
      const dLabel = `${parts[2]}/${parts[1]}`;
      const isActive = d === curSelected;
      html += `
        <button class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-light'}" 
                onclick="LiquidacionesApp.selectQuickDate('${d}')"
                style="padding:2px 8px;font-size:0.72rem;font-weight:700;"
                title="${count} registros en columnas de fecha el ${parts[2]}/${parts[1]}/${parts[0]}">
          ${dLabel} <span style="opacity:0.75;font-size:0.68rem;">(${count})</span>
        </button>
      `;
    });

    container.innerHTML = html;
  },

  renderLiquidadorTable(list) {
    const tbody = document.getElementById('liqTableBody');
    const badgeEl = document.getElementById('liqTableCountBadge');
    if (!tbody) return;

    if (badgeEl) badgeEl.textContent = `${list.length} registros`;

    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="18" style="text-align:center;padding:30px;color:var(--winet-text-muted);">Sin predios encontrados para la fecha o filtros seleccionados.</td></tr>';
      return;
    }

    const fechaVal = (document.getElementById('liqSlicerFecha')?.value || '').trim();
    const colFiltro = (document.getElementById('liqSlicerColumnaFecha')?.value || 'ALL').trim().toUpperCase();

    let html = '';
    list.slice(0, 500).forEach(p => {
      const avCount = this.countPredioAvances(p, fechaVal);
      const avPct = Math.round((avCount / 11) * 100);

      const renderCell = (field, isDate = true, colCode = '') => {
        const val = p[field] || '';
        if (!this.isCellAvance(val)) {
          return '<td class="col-av-cell empty">-</td>';
        }
        if (isDate && val.includes('-')) {
          const parts = val.split('-');
          const dStr = parts.length === 3 ? `${parts[2]}/${parts[1]}` : val;
          const fullDateStr = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : val;
          const isMatchedDate = Boolean(fechaVal && val === fechaVal && (colFiltro === 'ALL' || colFiltro === colCode));
          const isMatchedColOnly = Boolean(!fechaVal && colFiltro !== 'ALL' && colFiltro === colCode);

          if (isMatchedDate) {
            return `<td class="col-av-cell has-date" title="Coincidencia exacta en Col ${colCode}: ${fullDateStr}" style="background:var(--surface-green-tint);"><span style="background:var(--surface-green-strong);color:var(--tx-brand);border:1px solid var(--border-green);padding:2px 6px;border-radius:4px;font-weight:700;">${fullDateStr}</span></td>`;
          }
          if (isMatchedColOnly) {
            return `<td class="col-av-cell has-date" title="Col ${colCode}: ${fullDateStr}" style="background:var(--surface-green-tint);"><span style="background:var(--surface-green-strong);color:var(--tx-brand);border:1px solid var(--border-green);padding:2px 5px;border-radius:4px;font-weight:700;">${dStr}</span></td>`;
          }
          return `<td class="col-av-cell has-date" title="Col ${colCode}: ${fullDateStr}"><span style="background:var(--surface-subtle);color:var(--tx-primary);padding:2px 5px;border-radius:4px;">${dStr}</span></td>`;
        }
        return `<td class="col-av-cell has-date" title="${val}"><span style="background:var(--surface-sky-tint);color:var(--tx-sky);padding:2px 5px;border-radius:4px;font-weight:600;">${val.length > 12 ? val.substring(0, 10) + '...' : val}</span></td>`;
      };

      html += `
        <tr onclick="LiquidacionesApp.openPipelineModal('${p._uid || p.id}')" style="cursor:pointer;" title="Haga clic para ver trazabilidad del predio #${p.id}">
          <td class="cell-id">#${p.id}</td>
          <td class="cell-project" title="${p.proyecto}">
            <strong style="color:var(--tx-primary);">${p.proyecto.length > 25 ? p.proyecto.substring(0, 24) + '...' : p.proyecto}</strong>
          </td>
          <td><strong style="color:var(--tx-brand);font-size:0.74rem;">${p.contrata}</strong></td>
          <td style="color:var(--tx-sky);font-size:0.74rem;">${p.supervisor || '-'}</td>
          <td style="color:var(--tx-secondary);font-weight:600;font-size:0.74rem;">${p.liquidador || '-'}</td>
          ${renderCell('fecha_habilitacion', true, 'D')}
          ${renderCell('col_q_carga_entregables', true, 'Q')}
          ${renderCell('col_r_observacion1', true, 'R')}
          ${renderCell('col_s_subsanacion1', true, 'S')}
          ${renderCell('col_t_firma_liquidador', true, 'T')}
          ${renderCell('col_u_firma_supervisor', true, 'U')}
          ${renderCell('col_v_envio_acta_gis', true, 'V')}
          ${renderCell('col_w_nro_ficha_resumen', false, 'W')}
          ${renderCell('col_x_carga_fr_acta_gis', true, 'X')}
          ${renderCell('col_y_obs_ficha_resumen', true, 'Y')}
          ${renderCell('col_z_sub_ficha_resumen', true, 'Z')}
          ${renderCell('col_aa_envio_acta_fr_control', true, 'AA')}
          <td style="text-align:center;">
            <span class="badge ${avCount >= 9 ? 'badge-liquidado' : avCount >= 5 ? 'badge-observado' : 'badge-subsanacion'}" style="font-weight:900;">
              ${avCount}/11 (${avPct}%)
            </span>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  },

  exportLiquidadorExcel() {
    if (typeof XLSX === 'undefined') {
      alert('Librería SheetJS no cargada.');
      return;
    }
    const dataToExport = this.liqFilteredPredios.map(p => ({
      ID: p.id,
      ID_ASOCIADO: p.id_asociado,
      PROYECTO: p.proyecto,
      CONTRATA: p.contrata,
      SUPERVISOR: p.supervisor,
      LIQUIDADOR: p.liquidador,
      FASE: p.fase,
      STATUS: p.status,
      RESPONSABLE: p.responsable,
      COL_D_FECHA_HABILITACION: p.fecha_habilitacion,
      COL_Q_CARGA_ENTREGABLES: p.col_q_carga_entregables,
      COL_R_OBSERVACION1: p.col_r_observacion1,
      COL_S_SUBSANACION1: p.col_s_subsanacion1,
      COL_T_FIRMA_LIQUIDADOR: p.col_t_firma_liquidador,
      COL_U_FIRMA_SUPERVISOR: p.col_u_firma_supervisor,
      COL_V_ENVIO_ACTA_GIS: p.col_v_envio_acta_gis,
      COL_W_NRO_FICHA_RESUMEN: p.col_w_nro_ficha_resumen,
      COL_X_CARGA_FR_ACTA_GIS: p.col_x_carga_fr_acta_gis,
      COL_Y_OBS_FICHA_RESUMEN: p.col_y_obs_ficha_resumen,
      COL_Z_SUB_FICHA_RESUMEN: p.col_z_sub_ficha_resumen,
      COL_AA_ENVIO_ACTA_FR_CONTROL: p.col_aa_envio_acta_fr_control,
      TOTAL_AVANCES: this.countPredioAvances(p, ''),
      VALORIZACION_S: p.monto_s
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'AVANCES_Q_AA');
    XLSX.writeFile(wb, 'AVANCES_LIQUIDACIONES_Q_AA_WINET_2026.xlsx');
  },

  irAVisor(contrataName) {
    this.selectContrata(contrataName);
    this.switchTab('tab-visor-contratista');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  LiquidacionesApp.init();
});

if (typeof window !== 'undefined') {
  window.LiquidacionesApp = LiquidacionesApp;
}
