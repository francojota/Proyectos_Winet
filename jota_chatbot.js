/**
 * =========================================================================
 * WINET TELECOM - CHATBOT "JOTA" (CONSULTAS EN LÍNEA SHAREPOINT 2026)
 * Responde EXCLUSIVAMENTE con información existente en los libros Excel
 * sincronizados de SharePoint (window.LiquidacionesApp.predios).
 * =========================================================================
 */

const JotaBot = {
  isOpen: false,
  initialized: false,

  normalizeText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  },

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  formatDateDmy(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '-';
    const p = iso.split('-');
    return `${p[2]}/${p[1]}/${p[0]}`;
  },

  getPredios() {
    if (window.LiquidacionesApp && Array.isArray(window.LiquidacionesApp.predios)) {
      return window.LiquidacionesApp.predios;
    }
    if (typeof REAL_PREDIOS_DATA !== 'undefined' && Array.isArray(REAL_PREDIOS_DATA)) {
      return REAL_PREDIOS_DATA;
    }
    return [];
  },

  init() {
    if (this.initialized) return;
    this.initialized = true;

    const input = document.getElementById('jotaChatInput');
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendFromInput();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.toggle(false);
      }
    });

    this.updateStatusMeta();
    this.renderWelcome();
  },

  updateStatusMeta() {
    const meta = document.getElementById('jotaStatusMeta');
    if (!meta) return;
    const total = this.getPredios().length;
    meta.textContent = `SharePoint en línea • ${total.toLocaleString('es-PE')} predios`;
  },

  toggle(forceState) {
    const panel = document.getElementById('jotaChatPanel');
    const fab = document.getElementById('jotaFabBtn');
    if (!panel) return;
    this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
    panel.classList.toggle('open', this.isOpen);
    if (fab) fab.classList.toggle('active', this.isOpen);
    if (this.isOpen) {
      this.updateStatusMeta();
      const input = document.getElementById('jotaChatInput');
      if (input) setTimeout(() => input.focus(), 120);
    }
  },

  clearChat() {
    const msgs = document.getElementById('jotaChatMessages');
    if (msgs) msgs.innerHTML = '';
    this.renderWelcome();
  },

  renderWelcome() {
    const total = this.getPredios().length;
    const html = `
      <div class="jota-welcome-card">
        <div class="jota-welcome-title">Hola, soy <strong>Jota</strong></div>
        <p style="margin:4px 0 8px 0;font-size:0.75rem;color:var(--tx-secondary);line-height:1.45;">
          Asistente exclusivo de consultas sobre la base sincronizada de <strong>SharePoint WINET</strong> (${total.toLocaleString('es-PE')} predios). Pregúntame por <strong>Liquidador</strong>, <strong>Contrata</strong>, <strong>Responsable</strong>, <strong>Fase</strong>, <strong>Status</strong>, <strong>Mes</strong>, <strong>Predio</strong> o <strong>Avance Diario</strong>.
        </p>
        <div class="jota-quick-chips">
          <button type="button" class="jota-chip" onclick="JotaBot.askQuick('Resumen general')">📊 Resumen general</button>
          <button type="button" class="jota-chip" onclick="JotaBot.askQuick('Avance del último día')">📅 Avance último día</button>
          <button type="button" class="jota-chip" onclick="JotaBot.askQuick('Ranking de liquidadores')">👤 Ranking liquidadores</button>
          <button type="button" class="jota-chip" onclick="JotaBot.askQuick('Proyectos lado contrata')">🏗️ Lado Contrata</button>
          <button type="button" class="jota-chip" onclick="JotaBot.askQuick('Fichas observadas por contrata')">⚠️ Observados</button>
          <button type="button" class="jota-chip" onclick="JotaBot.askQuick('Resumen por fases')">🧭 Por Fases</button>
        </div>
      </div>
    `;
    this.appendMessage('bot', html, true);
  },

  askQuick(question) {
    if (!this.isOpen) this.toggle(true);
    this.handleUserMessage(question);
  },

  sendFromInput() {
    const input = document.getElementById('jotaChatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    this.handleUserMessage(text);
  },

  appendMessage(sender, content, isHtml = false) {
    const msgs = document.getElementById('jotaChatMessages');
    if (!msgs) return;

    const row = document.createElement('div');
    row.className = `jota-msg-row jota-msg-${sender}`;

    if (sender === 'bot') {
      row.innerHTML = `
        <img src="assets/jota_doom.png" alt="Jota" class="jota-msg-avatar">
        <div class="jota-msg-bubble jota-bubble-bot">${isHtml ? content : this.escapeHtml(content)}</div>
      `;
    } else {
      row.innerHTML = `
        <div class="jota-msg-bubble jota-bubble-user">${this.escapeHtml(content)}</div>
      `;
    }

    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
  },

  handleUserMessage(rawText) {
    this.appendMessage('user', rawText, false);
    const predios = this.getPredios();
    if (!predios || predios.length === 0) {
      this.appendMessage('bot', 'No hay datos sincronizados de SharePoint cargados en este momento. Presiona <strong>Sincronizar SharePoint</strong> para cargar los 13 libros Excel.', true);
      return;
    }

    const answerHtml = this.processQuery(rawText, predios);
    this.appendMessage('bot', answerHtml, true);
  },

  /* ==================== MOTOR DE ANÁLISIS DE CONSULTAS SHAREPOINT ==================== */
  parseQuery(rawText, predios) {
    const q = this.normalizeText(rawText);

    // 1. Contratas oficiales + alias
    const contrataAliases = [
      { key: 'B&H INPROSOL', terms: ['b&h inprosol', 'inprosol', 'b&h', 'bh inprosol'] },
      { key: 'CRUZOLI', terms: ['cruzoli'] },
      { key: 'DATANTENNA', terms: ['datantenna', 'datantena'] },
      { key: 'EJAS', terms: ['ejas'] },
      { key: 'F&S QUIROZ', terms: ['f&s quiroz', 'fs quiroz', 'quiroz'] },
      { key: 'H&M', terms: ['h&m', 'h y m'] },
      { key: 'INETEL', terms: ['inetel'] },
      { key: 'JOV', terms: ['jov'] },
      { key: 'OLMA', terms: ['olma'] },
      { key: 'SGM', terms: ['sgm'] },
      { key: 'SLIC', terms: ['slicpartner', 'slic'] },
      { key: 'SODEXTEL', terms: ['sodextel'] },
      { key: 'YOFC', terms: ['yofc'] }
    ];

    let contrata = null;
    for (const c of contrataAliases) {
      if (c.terms.some(t => new RegExp(`(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(q))) {
        contrata = c.key;
        break;
      }
    }

    // 2. Liquidadores y Supervisores reales de SharePoint
    const liqSet = new Set();
    const supSet = new Set();
    predios.forEach(p => {
      if (p.liquidador) liqSet.add(p.liquidador.trim());
      if (p.supervisor) supSet.add(p.supervisor.trim());
    });

    const matchPerson = (personSet) => {
      const candidates = Array.from(personSet).sort((a, b) => b.length - a.length);
      for (const full of candidates) {
        const normFull = this.normalizeText(full);
        if (normFull.length < 3 || normFull === 'liquidador' || normFull === 'supervisor' || normFull === 'sin asignar') continue;
        // Exact full name match
        if (q.includes(normFull)) return full;
        // Match first name if distinct (>= 4 chars)
        const firstToken = normFull.split(' ')[0];
        if (firstToken.length >= 4 && new RegExp(`(^|[^a-z0-9])${firstToken}([^a-z0-9]|$)`).test(q)) {
          return full;
        }
      }
      return null;
    };

    const mentionsSupervisorWord = /\bsupervisor(es)?\b/.test(q);
    const mentionsLiquidadorWord = /\bliquidador(es)?\b/.test(q);

    let liquidador = matchPerson(liqSet);
    let supervisor = null;
    if (mentionsSupervisorWord && !mentionsLiquidadorWord) {
      supervisor = matchPerson(supSet);
      if (supervisor && liquidador && this.normalizeText(supervisor) === this.normalizeText(liquidador)) {
        liquidador = null;
      }
    } else if (!liquidador) {
      supervisor = matchPerson(supSet);
    }

    // 3. Mes (Col. L)
    const monthsMap = [
      { key: 'enero', terms: ['enero', 'ene'] },
      { key: 'febrero', terms: ['febrero', 'feb'] },
      { key: 'marzo', terms: ['marzo', 'mar'] },
      { key: 'abril', terms: ['abril', 'abr'] },
      { key: 'mayo', terms: ['mayo', 'may'] },
      { key: 'junio', terms: ['junio', 'jun'] },
      { key: 'julio', terms: ['julio', 'jul'] },
      { key: 'agosto', terms: ['agosto', 'ago'] },
      { key: 'septiembre', terms: ['septiembre', 'setiembre', 'sep', 'set'] },
      { key: 'octubre', terms: ['octubre', 'oct'] },
      { key: 'noviembre', terms: ['noviembre', 'nov'] },
      { key: 'diciembre', terms: ['diciembre', 'dic'] }
    ];

    // Extraer fecha puntual (DD/MM/YYYY, DD/MM, YYYY-MM-DD, "20 de noviembre", "hoy", "ayer", "ultimo dia")
    let specificDate = null;
    let dateMentionedInText = false;
    const monthNumMap = {
      enero: '01', ene: '01', febrero: '02', feb: '02', marzo: '03', mar: '03',
      abril: '04', abr: '04', mayo: '05', may: '05', junio: '06', jun: '06',
      julio: '07', jul: '07', agosto: '08', ago: '08', septiembre: '09', setiembre: '09', sep: '09', set: '09',
      octubre: '10', oct: '10', noviembre: '11', nov: '11', diciembre: '12', dic: '12'
    };

    const isoMatch = q.match(/\b(202\d)-(\d{1,2})-(\d{1,2})\b/);
    const dmyMatch = q.match(/\b(\d{1,2})[/\-](\d{1,2})(?:[/\-](20\d{2}|\d{2}))?\b/);
    const textDateMatch = q.match(/\b(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)\b/);

    if (isoMatch) {
      specificDate = `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
      dateMentionedInText = true;
    } else if (dmyMatch) {
      const d = dmyMatch[1].padStart(2, '0');
      const m = dmyMatch[2].padStart(2, '0');
      let y = '2026';
      if (dmyMatch[3]) y = dmyMatch[3].length === 2 ? `20${dmyMatch[3]}` : dmyMatch[3];
      if (parseInt(m, 10) >= 1 && parseInt(m, 10) <= 12 && parseInt(d, 10) >= 1 && parseInt(d, 10) <= 31) {
        specificDate = `${y}-${m}-${d}`;
        dateMentionedInText = true;
      }
    } else if (textDateMatch) {
      const d = textDateMatch[1].padStart(2, '0');
      const m = monthNumMap[textDateMatch[2]];
      if (m) {
        specificDate = `2026-${m}-${d}`;
        dateMentionedInText = true;
      }
    } else if (/\bhoy\b/.test(q)) {
      const now = new Date();
      specificDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      dateMentionedInText = true;
    } else if (/\bayer\b/.test(q)) {
      const dt = new Date();
      dt.setDate(dt.getDate() - 1);
      specificDate = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      dateMentionedInText = true;
    }

    // Mes de liquidación (solo si el mes NO fue parte de "20 de noviembre")
    let mes = null;
    if (!textDateMatch) {
      for (const mo of monthsMap) {
        if (mo.terms.some(t => new RegExp(`(^|[^a-z0-9])${t}([^a-z0-9]|$)`).test(q))) {
          mes = mo.key;
          break;
        }
      }
    }

    // 4. Fase
    let fase = null;
    if (/carga\s*ficha|fase\s*1\b/.test(q)) fase = 'CARGA FICHA';
    else if (/revision\s*ficha|fase\s*2\b/.test(q)) fase = 'REVISION FICHA';
    else if (/firma\s*(de\s*)?ficha|fase\s*3\b/.test(q)) fase = 'FIRMA DE FICHA';
    else if (/acta\s*y\s*resumen|acta\s*\/\s*fr|fase\s*4\b/.test(q)) fase = 'ACTA Y RESUMEN';
    else if (/fase\s*control|fase\s*5\b|derivad[oa]s?\s*a\s*control|en\s*control\b/.test(q)) fase = 'CONTROL';

    // 5. Status (exacto o grupo observado)
    let status = null;
    let statusGroup = null;
    const statusMatchers = [
      { val: 'PENDIENTE ENTREGABLES', rx: /pendiente\s*(de\s*)?entregables?/ },
      { val: 'ENTREGABLES CARGADOS', rx: /entregables?\s*cargados?/ },
      { val: 'FICHA RESUMEN OBSERVADA', rx: /ficha\s*resumen\s*observad[oa]s?|fr\s*observad[oa]s?/ },
      { val: 'FICHA RESUMEN SUBSANADA', rx: /ficha\s*resumen\s*subsanad[oa]s?|fr\s*subsanad[oa]s?/ },
      { val: 'CREACION FICHA RESUMEN', rx: /creacion\s*(de\s*)?ficha\s*resumen/ },
      { val: 'REVISION FICHA RESUMEN', rx: /revision\s*(de\s*)?ficha\s*resumen/ },
      { val: 'FICHA OBSERVADA', rx: /ficha\s*observad[oa]s?/ },
      { val: 'FICHA SUBSANADA', rx: /ficha\s*subsanad[oa]s?/ },
      { val: 'FIRMA DEL SUPERVISOR', rx: /firma\s*(del\s*)?supervisor/ },
      { val: 'FICHA INDIVIDUAL PENDIENTE', rx: /ficha\s*individual\s*pendiente|indiv\.?\s*pendiente/ },
      { val: 'FICHA INDIVIDUAL FIRMADA', rx: /ficha\s*individual\s*firmada|indiv\.?\s*firmada/ },
      { val: 'CREACION ACTA GIS', rx: /creacion\s*(de\s*)?acta\s*gis|\bacta\s*gis\b/ },
      { val: 'SOLICITUD DE RQ', rx: /solicitud\s*(de\s*)?rq|\bcon\s*rq\b|\ben\s*rq\b/ }
    ];
    for (const sm of statusMatchers) {
      if (sm.rx.test(q)) { status = sm.val; break; }
    }
    if (!status && /\bobservad[oa]s?\b|\bobservacion(es)?\b/.test(q)) {
      statusGroup = 'OBSERVADO';
    } else if (!status && /\bsubsanad[oa]s?\b/.test(q)) {
      statusGroup = 'SUBSANADO';
    }

    // 6. Responsable
    let responsable = null;
    if (/lado\s*contrata|responsable\s*:?\s*contrata|a\s*cargo\s*de\s*(la\s*)?contrata/.test(q)) responsable = 'CONTRATA';
    else if (/lado\s*liquidador|responsable\s*:?\s*liquidador|a\s*cargo\s*de\s*(los\s*)?liquidador/.test(q)) responsable = 'LIQUIDADOR';
    else if (/lado\s*supervisor|responsable\s*:?\s*supervisor|a\s*cargo\s*de\s*(los\s*)?supervisor/.test(q)) responsable = 'SUPERVISOR';
    else if (/\bjefatura\b/.test(q)) responsable = 'JEFATURA';
    else if (/responsable\s*:?\s*control/.test(q)) responsable = 'CONTROL';

    // 7. Columna específica de avance (Q..AA, D)
    let colCode = null;
    const colMatch = q.match(/\bcol(?:umna)?\s*(aa|[dqrstuvwxyz])\b/);
    if (colMatch) colCode = colMatch[1].toUpperCase();

    // 8. Predio ID o búsqueda por proyecto
    let predioId = null;
    const idMatch = q.match(/(?:#|id\s*:?\s*|predio\s*#?\s*)(\d{3,8})\b/) || q.match(/^\s*(\d{4,7})\s*$/);
    if (idMatch) predioId = idMatch[1];

    // 9. Intención principal
    const isDaily = dateMentionedInText || /avance\s*diario|ultimo\s*dia|ultima\s*fecha|actividad\s*diaria|promedio\s*diario|dias?\s*con\s*mas|mayor\s*actividad|que\s*se\s*avanzo|que\s*avanzo|cuanto\s*avanzo|movimientos?\s*del\s*dia/.test(q);
    const isRankingLiq = /(ranking|top|comparar|comparativa|todos\s*los|por)\s*(de\s*)?liquidador/.test(q) || /\bliquidadores\b/.test(q) && !liquidador && !contrata && !isDaily;
    const isRankingContrata = /(ranking|top|comparar|comparativa|por)\s*(de\s*)?contrata/.test(q) || /\bcontratas\b|\bcontratistas\b/.test(q) && !contrata && !liquidador && !isDaily;
    const isByPhase = /por\s*fases?|resumen\s*de\s*fases?|distribucion\s*(por\s*)?fases?/.test(q);
    const isByStatus = /por\s*status|por\s*estado|lista\s*de\s*status/.test(q);
    const isSummary = /resumen\s*general|estado\s*general|panorama|total\s*(de\s*)?(predios|proyectos|cartera)|valorizacion|monto\s*total|como\s*vamos|kpi/.test(q);
    const isGreeting = /^(hola|buenos?\s*dias?|buenas?\s*tardes?|buenas?\s*noches?|hey|saludos|ayuda|help|quien\s*eres|que\s*haces|que\s*puedes\s*hacer)\b/.test(q);
    const isModifyRequest = /\b(elimina|borra|modifica|edita|cambia|actualiza\s*el\s*excel|agrega\s*un\s*predio|crea\s*un)\b/.test(q);

    // Búsqueda por nombre de edificio si no hubo otra intención
    let matchedProjectByName = null;
    if (!predioId && !isDaily && !isGreeting && (/predio|edificio|proyecto|buscar|estado\s+de\s+/.test(q) || (!contrata && !liquidador && !supervisor && !fase && !status && !statusGroup && !responsable && !mes && !isSummary && !isRankingLiq && !isRankingContrata && !isByPhase && !isByStatus))) {
      const cleanNeedle = q
        .replace(/\b(como\s*va|estado\s*de|buscar|predio|edificio|proyecto|el|la|los|las|del|de|dime|cual\s*es|info|informacion|sobre)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleanNeedle.length >= 4) {
        const hits = predios.filter(p => this.normalizeText(p.proyecto).includes(cleanNeedle));
        if (hits.length > 0 && hits.length <= 25) {
          matchedProjectByName = { needle: cleanNeedle, hits };
        }
      }
    }

    return {
      rawText, q, contrata, liquidador, supervisor, mes, fase, status, statusGroup,
      responsable, colCode, specificDate, dateMentionedInText, predioId, matchedProjectByName,
      isDaily, isRankingLiq, isRankingContrata, isByPhase, isByStatus, isSummary, isGreeting, isModifyRequest
    };
  },

  applyFilters(predios, parsed) {
    return predios.filter(p => {
      if (parsed.contrata) {
        const c = String(p.contrata || '').toUpperCase();
        if (c !== parsed.contrata && !(parsed.contrata === 'SLIC' && c === 'SLICPARTNER') && !(parsed.contrata === 'B&H INPROSOL' && c === 'INPROSOL')) {
          return false;
        }
      }
      if (parsed.liquidador && String(p.liquidador || '').trim() !== parsed.liquidador) return false;
      if (parsed.supervisor && String(p.supervisor || '').trim() !== parsed.supervisor) return false;
      if (parsed.responsable && String(p.responsable || '').toUpperCase() !== parsed.responsable) return false;
      if (parsed.fase && String(p.fase || '').toUpperCase() !== parsed.fase) return false;
      if (parsed.status && String(p.status || '').toUpperCase() !== parsed.status) return false;
      if (parsed.statusGroup === 'OBSERVADO' && !String(p.status || '').toUpperCase().includes('OBSERV')) return false;
      if (parsed.statusGroup === 'SUBSANADO' && !String(p.status || '').toUpperCase().includes('SUBSAN')) return false;
      if (parsed.mes) {
        const pMes = window.LiquidacionesApp
          ? window.LiquidacionesApp.normalizeMonthName(p.mes_liquidacion_raw || p.mes_liquidacion, p.fecha_habilitacion)
          : String(p.mes_liquidacion || '').toLowerCase();
        if (pMes !== parsed.mes) return false;
      }
      return true;
    });
  },

  processQuery(rawText, predios) {
    const parsed = this.parseQuery(rawText, predios);

    // Regla estricta: solo consultas (no modificaciones)
    if (parsed.isModifyRequest) {
      return `
        <div><strong>Modo solo consulta:</strong> No puedo modificar, crear ni eliminar registros. Solo respondo consultas de lectura basadas en la información existente en los libros Excel de <strong>SharePoint</strong>.</div>
      `;
    }

    // Saludo / Ayuda
    if (parsed.isGreeting && !parsed.contrata && !parsed.liquidador && !parsed.isDaily && !parsed.fase && !parsed.status && !parsed.mes && !parsed.predioId) {
      return `
        <div>¡Hola! Soy <strong>Jota</strong>. Respondo únicamente con datos reales del <strong>SharePoint WINET</strong> (${predios.length.toLocaleString('es-PE')} predios).</div>
        <div style="margin-top:6px;font-size:0.72rem;color:var(--tx-muted);">Prueba consultarme por ejemplo:</div>
        <ul class="jota-list">
          <li><em>"¿Cuántos proyectos tiene EJAS en octubre?"</em></li>
          <li><em>"Avance diario del último día"</em> o <em>"Avance del 20/11"</em></li>
          <li><em>"¿Qué tiene Christian A. en Revisión Ficha?"</em></li>
          <li><em>"Proyectos lado contrata de SLIC"</em></li>
          <li><em>"Predio 11885"</em></li>
        </ul>
      `;
    }

    // 1. Búsqueda puntual de Predio por ID
    if (parsed.predioId) {
      return this.answerPredioLookup(parsed.predioId, predios);
    }

    // 2. Búsqueda por nombre de proyecto/edificio
    if (parsed.matchedProjectByName) {
      return this.answerProjectNameSearch(parsed.matchedProjectByName.needle, parsed.matchedProjectByName.hits);
    }

    // 3. Consultas de Avance Diario (fechas puntuales, último día, promedios diarios)
    if (parsed.isDaily) {
      return this.answerDailyProgress(parsed, predios);
    }

    const hasAnyFilter = Boolean(
      parsed.contrata || parsed.liquidador || parsed.supervisor ||
      parsed.responsable || parsed.fase || parsed.status || parsed.statusGroup || parsed.mes
    );

    // 4. Ranking de Liquidadores (global o con filtros)
    if (parsed.isRankingLiq) {
      return this.answerRanking('liquidador', parsed, predios);
    }

    // 5. Ranking de Contratas (global o con filtros)
    if (parsed.isRankingContrata) {
      return this.answerRanking('contrata', parsed, predios);
    }

    // 6. Resumen por Fases o por Status
    if (parsed.isByPhase) {
      return this.answerBreakdown('fase', parsed, predios);
    }
    if (parsed.isByStatus) {
      return this.answerBreakdown('status', parsed, predios);
    }

    // 7. Consulta filtrada combinada (Liquidador, Contrata, Responsable, Fase, Status, Mes)
    if (hasAnyFilter) {
      return this.answerFilteredQuery(parsed, predios);
    }

    // 8. Resumen General de Cartera
    if (parsed.isSummary) {
      return this.answerGeneralSummary(predios);
    }

    // 9. Fuera de alcance (Guard estricto de SharePoint)
    return `
      <div>
        <strong style="color:var(--tx-amber);"><i class="fa fa-shield-alt"></i> Consulta fuera de base SharePoint</strong>
        <p style="margin:5px 0 0 0;font-size:0.74rem;color:var(--tx-secondary);line-height:1.45;">
          Solo puedo responder consultas basadas en la información existente en los libros Excel de <strong>SharePoint</strong> sincronizados: <strong>Liquidador</strong>, <strong>Responsable</strong>, <strong>Contrata</strong>, <strong>Mes</strong>, <strong>Status</strong>, <strong>Fase</strong>, <strong>Predio/ID</strong> y <strong>Avance Diario</strong>.
        </p>
      </div>
    `;
  },

  answerPredioLookup(predioId, predios) {
    const matches = predios.filter(p => String(p.id).trim() === String(predioId).trim() || String(p.id_asociado || '').trim() === String(predioId).trim());
    if (matches.length === 0) {
      return `No se encontró ningún predio con ID <strong>#${this.escapeHtml(predioId)}</strong> en la base actual de SharePoint.`;
    }

    const p = matches[0];
    const uid = (p._uid || p.id).replace(/'/g, "\\'");
    const lastDate = p.fecha_envio_control_adm || p.fecha_firma_acta_gis || p.fecha_envio_rq || p.fecha_firma_supervisor || p.fecha_firma_liquidador || p.fecha_subsanacion || p.fecha_observado || p.fecha_carga_entregables || p.fecha_habilitacion || '-';

    return `
      <div class="jota-res-head">
        <strong style="color:var(--tx-brand);">#${this.escapeHtml(p.id)} &mdash; ${this.escapeHtml(p.proyecto)}</strong>
      </div>
      <div class="jota-kv-grid">
        <div><span>Contrata:</span> <strong>${this.escapeHtml(p.contrata)}</strong></div>
        <div><span>Mes (Col. L):</span> <strong>${this.escapeHtml((p.mes_liquidacion_raw || p.mes_liquidacion || '-').toUpperCase())}</strong></div>
        <div><span>Fase:</span> <strong>${this.escapeHtml(p.fase)}</strong></div>
        <div><span>Status:</span> <strong>${this.escapeHtml(p.status)}</strong></div>
        <div><span>Responsable:</span> <strong>${this.escapeHtml(p.responsable)}</strong></div>
        <div><span>Liquidador:</span> <strong>${this.escapeHtml(p.liquidador || '-')}</strong></div>
        <div><span>Supervisor:</span> <strong>${this.escapeHtml(p.supervisor || '-')}</strong></div>
        <div><span>Último hito:</span> <strong>${this.formatDateDmy(lastDate)}</strong></div>
        <div><span>Ficha Resumen:</span> <strong>${this.escapeHtml(p.nro_ficha_resumen || 'Pendiente')}</strong></div>
        <div><span>Valorización:</span> <strong style="color:var(--tx-brand);">S/ ${(p.monto_s || 3500).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong></div>
      </div>
      <div style="margin-top:8px;">
        <button type="button" class="jota-action-btn" onclick="LiquidacionesApp.openPipelineModal('${uid}')">
          <i class="fa fa-sitemap"></i> Abrir trazabilidad completa
        </button>
      </div>
    `;
  },

  answerProjectNameSearch(needle, hits) {
    if (hits.length === 1) {
      return this.answerPredioLookup(hits[0].id, hits);
    }
    const items = hits.slice(0, 6).map(p => {
      const uid = (p._uid || p.id).replace(/'/g, "\\'");
      return `
        <div class="jota-predio-row" onclick="LiquidacionesApp.openPipelineModal('${uid}')">
          <span><strong style="color:var(--tx-brand);">#${this.escapeHtml(p.id)}</strong> ${this.escapeHtml(p.proyecto)}</span>
          <span class="jota-mini-tag">${this.escapeHtml(p.contrata)} &bull; ${this.escapeHtml(p.fase)}</span>
        </div>
      `;
    }).join('');

    return `
      <div>Se encontraron <strong>${hits.length}</strong> predios en SharePoint que coinciden con <em>"${this.escapeHtml(needle)}"</em>:</div>
      <div class="jota-predio-list">${items}</div>
      ${hits.length > 6 ? `<div style="font-size:0.68rem;color:var(--tx-muted);margin-top:4px;">Mostrando 6 de ${hits.length}. Haz clic en cualquiera para ver su trazabilidad.</div>` : ''}
    `;
  },

  answerDailyProgress(parsed, predios) {
    const app = window.LiquidacionesApp;
    const basePredios = this.applyFilters(predios, parsed);
    const allDateCols = typeof COLUMNAS_FECHAS_SHAREPOINT !== 'undefined' ? COLUMNAS_FECHAS_SHAREPOINT : [];
    const targetCols = parsed.colCode
      ? allDateCols.filter(c => c.col === parsed.colCode)
      : allDateCols.filter(c => c.col !== 'D'); // Por defecto columnas de avance Q a AA (o D si la piden)

    // Mapa fecha -> registros
    const dateBuckets = {};
    basePredios.forEach(p => {
      targetCols.forEach(c => {
        const d = p[c.field];
        if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
          if (!dateBuckets[d]) dateBuckets[d] = { count: 0, predios: new Set(), byLiq: {}, byContrata: {}, byCol: {} };
          dateBuckets[d].count++;
          dateBuckets[d].predios.add(p._uid || p.id);
          const l = p.liquidador || 'SIN ASIGNAR';
          const cn = p.contrata || 'SIN CONTRATA';
          dateBuckets[d].byLiq[l] = (dateBuckets[d].byLiq[l] || 0) + 1;
          dateBuckets[d].byContrata[cn] = (dateBuckets[d].byContrata[cn] || 0) + 1;
          dateBuckets[d].byCol[c.shortLabel] = (dateBuckets[d].byCol[c.shortLabel] || 0) + 1;
        }
      });
    });

    const sortedDates = Object.keys(dateBuckets).sort((a, b) => b.localeCompare(a));
    if (sortedDates.length === 0) {
      return `No existen fechas de avance registradas en SharePoint para los filtros indicados.`;
    }

    // Si pidió promedio diario o días con mayor actividad (sin una fecha puntual)
    if (!parsed.specificDate && /promedio\s*diario|dias?\s*con\s*mas|mayor\s*actividad/.test(parsed.q)) {
      const topDays = Object.entries(dateBuckets)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 6);
      const totalCells = sortedDates.reduce((acc, d) => acc + dateBuckets[d].count, 0);
      const avgPerDay = (totalCells / sortedDates.length).toFixed(1);

      const rows = topDays.map(([d, info]) => `
        <div class="jota-stat-row">
          <span><strong>${this.formatDateDmy(d)}</strong> (${info.predios.size} predios)</span>
          <strong style="color:var(--tx-brand);">${info.count} hitos</strong>
        </div>
      `).join('');

      return `
        <div><strong>Actividad Diaria en SharePoint (Cols Q–AA)</strong></div>
        <div class="jota-kpi-strip">
          <div class="jota-kpi-mini"><span>Días activos</span><strong>${sortedDates.length}</strong></div>
          <div class="jota-kpi-mini"><span>Total hitos</span><strong>${totalCells.toLocaleString('es-PE')}</strong></div>
          <div class="jota-kpi-mini"><span>Promedio/día</span><strong style="color:var(--tx-brand);">${avgPerDay}</strong></div>
        </div>
        <div style="font-size:0.7rem;color:var(--tx-muted);margin:6px 0 4px 0;">Días con mayor actividad:</div>
        ${rows}
      `;
    }

    // Fecha objetivo: la pedida por el usuario o el último día con registros
    let targetDate = parsed.specificDate || sortedDates[0];
    let fallbackNotice = '';
    if (parsed.specificDate && !dateBuckets[parsed.specificDate]) {
      const latest = sortedDates[0];
      fallbackNotice = `<div style="font-size:0.71rem;color:var(--tx-amber);margin-bottom:6px;">No hay hitos registrados el <strong>${this.formatDateDmy(parsed.specificDate)}</strong> en SharePoint. El último día con actividad registrada es <strong>${this.formatDateDmy(latest)}</strong>:</div>`;
      targetDate = latest;
    }

    const dayInfo = dateBuckets[targetDate];
    const filterDesc = this.describeActiveFilters(parsed);

    const topLiqs = Object.entries(dayInfo.byLiq).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const topCols = Object.entries(dayInfo.byCol).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const liqRows = topLiqs.map(([l, cnt]) => `
      <div class="jota-stat-row">
        <span>${this.escapeHtml(l)}</span>
        <strong style="color:var(--tx-brand);">${cnt} hitos</strong>
      </div>
    `).join('');

    const colTags = topCols.map(([col, cnt]) => `<span class="jota-mini-tag">${this.escapeHtml(col)}: <strong>${cnt}</strong></span>`).join(' ');

    return `
      ${fallbackNotice}
      <div><strong>Avance Diario &bull; ${this.formatDateDmy(targetDate)}</strong>${filterDesc ? ` <span style="font-size:0.7rem;color:var(--tx-muted);">(${filterDesc})</span>` : ''}</div>
      <div class="jota-kpi-strip">
        <div class="jota-kpi-mini"><span>Hitos / Celdas</span><strong style="color:var(--tx-brand);">${dayInfo.count}</strong></div>
        <div class="jota-kpi-mini"><span>Predios movidos</span><strong>${dayInfo.predios.size}</strong></div>
        <div class="jota-kpi-mini"><span>Contratas</span><strong>${Object.keys(dayInfo.byContrata).length}</strong></div>
      </div>
      <div style="font-size:0.7rem;color:var(--tx-muted);margin:6px 0 3px 0;">Avance por Liquidador ese día:</div>
      ${liqRows}
      <div style="font-size:0.7rem;color:var(--tx-muted);margin:7px 0 4px 0;">Columnas con movimiento:</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;">${colTags}</div>
      ${app ? `
        <div style="margin-top:8px;">
          <button type="button" class="jota-action-btn" onclick="LiquidacionesApp.switchTab('tab-seguimiento-liquidador'); LiquidacionesApp.selectQuickDate('${targetDate}');">
            <i class="fa fa-calendar-day"></i> Ver celdas exactas en tablero
          </button>
        </div>
      ` : ''}
    `;
  },

  answerFilteredQuery(parsed, predios) {
    const list = this.applyFilters(predios, parsed);
    const totalGlobal = predios.length || 1;
    const count = list.length;
    const pctGlobal = ((count / totalGlobal) * 100).toFixed(1);
    const filterDesc = this.describeActiveFilters(parsed);

    if (count === 0) {
      return `No existen proyectos registrados en SharePoint con el cruce: <strong>${filterDesc}</strong> (0 resultados).`;
    }

    const enControl = list.filter(p => String(p.fase || '').toUpperCase().includes('CONTROL') || String(p.status || '').toUpperCase().includes('RQ')).length;
    const pctControl = ((enControl / count) * 100).toFixed(1);
    const obsCount = list.filter(p => String(p.status || '').toUpperCase().includes('OBSERV')).length;
    const monto = list.reduce((acc, p) => acc + (p.monto_s || 3500), 0);

    // Elegir dimensión más útil para el desglose
    let breakdownTitle = 'Distribución por Fase';
    let groupKey = 'fase';
    if (parsed.fase && !parsed.status) {
      breakdownTitle = 'Desglose por Status';
      groupKey = 'status';
    } else if ((parsed.status || parsed.statusGroup || parsed.responsable) && !parsed.contrata) {
      breakdownTitle = 'Top Contratas';
      groupKey = 'contrata';
    } else if (parsed.contrata && !parsed.liquidador && /liquidador/.test(parsed.q)) {
      breakdownTitle = 'Distribución por Liquidador';
      groupKey = 'liquidador';
    } else if (parsed.liquidador && !parsed.contrata && /contrata/.test(parsed.q)) {
      breakdownTitle = 'Distribución por Contrata';
      groupKey = 'contrata';
    }

    const grouped = {};
    list.forEach(p => {
      const k = (p[groupKey] || 'SIN DATO').trim();
      grouped[k] = (grouped[k] || 0) + 1;
    });
    const topGroups = Object.entries(grouped).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const groupRows = topGroups.map(([k, v]) => `
      <div class="jota-stat-row">
        <span>${this.escapeHtml(k)}</span>
        <strong>${v} <span style="color:var(--tx-muted);font-weight:500;">(${((v / count) * 100).toFixed(0)}%)</span></strong>
      </div>
    `).join('');

    const samplePredios = list.slice(0, 4).map(p => {
      const uid = (p._uid || p.id).replace(/'/g, "\\'");
      return `
        <div class="jota-predio-row" onclick="LiquidacionesApp.openPipelineModal('${uid}')">
          <span><strong style="color:var(--tx-brand);">#${this.escapeHtml(p.id)}</strong> ${this.escapeHtml(p.proyecto.length > 26 ? p.proyecto.substring(0, 25) + '…' : p.proyecto)}</span>
          <span class="jota-mini-tag">${this.escapeHtml(p.status)}</span>
        </div>
      `;
    }).join('');

    const safeContrata = (parsed.contrata || 'TODAS').replace(/'/g, "\\'");
    const safeLiq = (parsed.liquidador || '').replace(/'/g, "\\'");

    return `
      <div><strong>Consulta SharePoint:</strong> ${filterDesc}</div>
      <div class="jota-kpi-strip">
        <div class="jota-kpi-mini"><span>Proyectos</span><strong style="color:var(--tx-brand);">${count.toLocaleString('es-PE')}</strong></div>
        <div class="jota-kpi-mini"><span>% Cartera</span><strong>${pctGlobal}%</strong></div>
        <div class="jota-kpi-mini"><span>En Control</span><strong>${enControl} (${pctControl}%)</strong></div>
      </div>
      <div style="font-size:0.71rem;color:var(--tx-secondary);margin:4px 0 6px 0;">
        Valorización: <strong style="color:var(--tx-brand);">S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong> &bull; Observados: <strong style="color:var(--tx-rose);">${obsCount}</strong>
      </div>
      <div style="font-size:0.7rem;color:var(--tx-muted);margin-bottom:3px;">${breakdownTitle}:</div>
      ${groupRows}
      <div style="font-size:0.7rem;color:var(--tx-muted);margin:7px 0 3px 0;">Ejemplos en base (clic para trazabilidad):</div>
      <div class="jota-predio-list">${samplePredios}</div>
      ${parsed.contrata ? `
        <div style="margin-top:8px;">
          <button type="button" class="jota-action-btn" onclick="LiquidacionesApp.switchTab('tab-visor-contratista'); LiquidacionesApp.selectContrata('${safeContrata}'); ${safeLiq ? `document.getElementById('visorLiquidador').value='${safeLiq}'; LiquidacionesApp.renderContractorSheet();` : ''}">
            <i class="fa fa-table"></i> Abrir en Hoja PREDIOS
          </button>
        </div>
      ` : ''}
    `;
  },

  answerRanking(field, parsed, predios) {
    const list = this.applyFilters(predios, parsed);
    const total = list.length || 1;
    const filterDesc = this.describeActiveFilters(parsed);

    const map = {};
    list.forEach(p => {
      const k = (p[field] || 'SIN ASIGNAR').trim();
      if (!map[k]) map[k] = { count: 0, rq: 0 };
      map[k].count++;
      if (String(p.fase || '').toUpperCase().includes('CONTROL') || String(p.status || '').toUpperCase().includes('RQ')) {
        map[k].rq++;
      }
    });

    const sorted = Object.entries(map).sort((a, b) => b[1].count - a[1].count).slice(0, 10);
    const label = field === 'liquidador' ? 'Liquidadores' : 'Contratas';

    const rows = sorted.map(([name, st], idx) => {
      const pctRq = st.count > 0 ? Math.round((st.rq / st.count) * 100) : 0;
      return `
        <div class="jota-stat-row">
          <span><strong style="color:var(--tx-muted);margin-right:4px;">${idx + 1}.</strong> ${this.escapeHtml(name)}</span>
          <span><strong>${st.count}</strong> <span style="color:var(--tx-brand);font-size:0.69rem;">(${pctRq}% RQ)</span></span>
        </div>
      `;
    }).join('');

    return `
      <div><strong>Ranking de ${label}</strong>${filterDesc ? ` <span style="font-size:0.7rem;color:var(--tx-muted);">(${filterDesc})</span>` : ''}</div>
      <div style="font-size:0.71rem;color:var(--tx-muted);margin:3px 0 6px 0;">Base evaluada: <strong>${list.length.toLocaleString('es-PE')}</strong> proyectos (${((list.length / total) * 100).toFixed(0)}%)</div>
      ${rows || '<div style="color:var(--tx-muted);">Sin registros</div>'}
    `;
  },

  answerBreakdown(field, parsed, predios) {
    const list = this.applyFilters(predios, parsed);
    const total = list.length || 1;
    const filterDesc = this.describeActiveFilters(parsed);

    const map = {};
    list.forEach(p => {
      const k = (p[field] || 'SIN DATO').trim();
      map[k] = (map[k] || 0) + 1;
    });

    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const title = field === 'fase' ? 'Resumen por Macro-Fase' : 'Resumen por Status Oficial';
    const rows = sorted.map(([k, v]) => `
      <div class="jota-stat-row">
        <span>${this.escapeHtml(k)}</span>
        <strong>${v} <span style="color:var(--tx-brand);font-size:0.69rem;">(${((v / total) * 100).toFixed(1)}%)</span></strong>
      </div>
    `).join('');

    return `
      <div><strong>${title}</strong>${filterDesc ? ` <span style="font-size:0.7rem;color:var(--tx-muted);">(${filterDesc})</span>` : ''}</div>
      <div style="font-size:0.71rem;color:var(--tx-muted);margin:3px 0 6px 0;">Total evaluado: <strong>${list.length.toLocaleString('es-PE')}</strong> predios</div>
      ${rows}
    `;
  },

  answerGeneralSummary(predios) {
    const total = predios.length;
    const safeTotal = total || 1;
    const enControl = predios.filter(p => String(p.fase || '').toUpperCase().includes('CONTROL') || String(p.status || '').toUpperCase().includes('RQ')).length;
    const ladoContrata = predios.filter(p => String(p.responsable || '').toUpperCase() === 'CONTRATA').length;
    const conGis = predios.filter(p => Boolean(p.fecha_firma_acta_gis)).length;
    const obs = predios.filter(p => String(p.status || '').toUpperCase().includes('OBSERV')).length;
    const monto = predios.reduce((acc, p) => acc + (p.monto_s || 3500), 0);

    return `
      <div><strong>Resumen Ejecutivo SharePoint 2026</strong></div>
      <div class="jota-kpi-strip">
        <div class="jota-kpi-mini"><span>Total Cartera</span><strong>${total.toLocaleString('es-PE')}</strong></div>
        <div class="jota-kpi-mini"><span>Control (RQ)</span><strong style="color:var(--tx-brand);">${enControl.toLocaleString('es-PE')} (${((enControl / safeTotal) * 100).toFixed(1)}%)</strong></div>
        <div class="jota-kpi-mini"><span>Lado Contrata</span><strong style="color:var(--tx-amber);">${ladoContrata.toLocaleString('es-PE')} (${((ladoContrata / safeTotal) * 100).toFixed(1)}%)</strong></div>
      </div>
      <div class="jota-stat-row"><span>Con Acta GIS</span><strong style="color:var(--tx-violet);">${conGis.toLocaleString('es-PE')} (${((conGis / safeTotal) * 100).toFixed(1)}%)</strong></div>
      <div class="jota-stat-row"><span>Observados</span><strong style="color:var(--tx-rose);">${obs.toLocaleString('es-PE')}</strong></div>
      <div class="jota-stat-row"><span>Valorización Total</span><strong style="color:var(--tx-brand);">S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong></div>
    `;
  },

  describeActiveFilters(parsed) {
    const parts = [];
    if (parsed.contrata) parts.push(`Contrata: ${parsed.contrata}`);
    if (parsed.liquidador) parts.push(`Liquidador: ${parsed.liquidador}`);
    if (parsed.supervisor) parts.push(`Supervisor: ${parsed.supervisor}`);
    if (parsed.responsable) parts.push(`Resp: ${parsed.responsable}`);
    if (parsed.fase) parts.push(`Fase: ${parsed.fase}`);
    if (parsed.status) parts.push(`Status: ${parsed.status}`);
    else if (parsed.statusGroup) parts.push(`Status: ${parsed.statusGroup}`);
    if (parsed.mes) parts.push(`Mes: ${parsed.mes.charAt(0).toUpperCase() + parsed.mes.slice(1)}`);
    if (parsed.colCode) parts.push(`Col ${parsed.colCode}`);
    return parts.join(' • ');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => JotaBot.init(), 80);
});

if (typeof window !== 'undefined') {
  window.JotaBot = JotaBot;
}
