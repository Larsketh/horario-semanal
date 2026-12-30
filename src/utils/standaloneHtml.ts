import { TEMARIO_DATA } from './scheduleData';
import { ALL_TOPIC_GUIDES } from './topicEngine';

export function generateStandaloneHtml(): string {
  const temarioJson = JSON.stringify(TEMARIO_DATA).replace(/</g, '\\u003c');
  const guidesJson = JSON.stringify(ALL_TOPIC_GUIDES).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Horario Semanal</title>
<style>
  :root { color-scheme: dark; --bg:#0c0c10; --surface:#14141c; --surface-alt:#1a1824; --border:#2c263d; --text:#f4f3f8; --text-muted:#a19bb5; --candy-soft:#e879f9;
    --study-bg:rgba(124,58,237,.25); --study-border:#a855f7; --free-bg:rgba(39,39,48,.55); --free-border:#71717a; --exercise-bg:rgba(217,70,239,.16); --clean-bg:rgba(76,29,149,.24); --sleep-bg:rgba(46,16,101,.55);
    box-sizing:border-box; padding-top:env(safe-area-inset-top,0px); padding-bottom:env(safe-area-inset-bottom,0px); }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family:system-ui,-apple-system,'Segoe UI',sans-serif; background:radial-gradient(circle at top left,#1e1333 0%,#0e0e13 45%,var(--bg) 100%); color:var(--text); padding:20px; line-height:1.4; }
  .container { max-width:1420px; margin:0 auto; }
  header { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; padding:15px 20px; background:linear-gradient(135deg,#16151f,#1d142e); border:1px solid var(--border); border-radius:16px; box-shadow:0 10px 28px rgba(0,0,0,.65); }
  h1 { font-size:1.35rem; font-weight:800; color:#f5d0fe; }
  .subtitle { font-size:.82rem; color:var(--text-muted); margin-top:2px; }
  .header-actions { display:flex; flex-wrap:wrap; align-items:center; gap:10px; }
  .widget-box { display:flex; flex-direction:column; background:#100f18; border:1px solid #3f2b63; padding:7px 14px; border-radius:12px; }
  .live-clock { align-items:flex-end; }
  .widget-main { font-family:ui-monospace,Menlo,Consolas,monospace; font-variant-numeric:tabular-nums; font-size:1.02rem; font-weight:800; color:#f5d0fe; letter-spacing:.03em; }
  .widget-sub { font-size:.72rem; color:var(--text-muted); text-transform:capitalize; }
  .prog-card { background:#12101c; border:1px solid #3f2b63; border-radius:14px; padding:12px 18px; margin-bottom:16px; }
  .prog-top { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; font-size:.84rem; font-weight:800; color:#f5d0fe; margin-bottom:8px; gap:8px; }
  .prog-track { width:100%; height:12px; background:#1f1a33; border-radius:999px; overflow:hidden; border:1px solid #352754; }
  .prog-fill { height:100%; width:0%; background:linear-gradient(90deg,#7c3aed,#d946ef,#f0abfc); border-radius:999px; transition:width .35s ease; }
  .table-wrapper { overflow-x:auto; border:1px solid var(--border); border-radius:16px; background:var(--surface); box-shadow:0 16px 36px rgba(0,0,0,.7); }
  table { width:100%; border-collapse:collapse; min-width:1080px; font-size:.82rem; font-variant-numeric:tabular-nums; }
  thead th { background:linear-gradient(180deg,#171226,#111018); color:var(--candy-soft); font-weight:800; text-transform:uppercase; letter-spacing:.05em; padding:13px 10px; border-bottom:2px solid #3b285c; border-right:1px solid var(--border); position:sticky; top:0; z-index:2; text-align:center; }
  thead th:first-child { width:130px; left:0; z-index:3; background:#13111c; }
  thead th.active-day-header { background:linear-gradient(180deg,#581c87,#3b0764); color:#fff; border-bottom:2px solid #f0abfc; }
  tbody td { padding:10px 10px; border-bottom:1px solid var(--border); border-right:1px solid var(--border); vertical-align:middle; text-align:center; }
  tbody tr:nth-child(even) td:not(:first-child) { background-color:var(--surface-alt); }
  tbody td:first-child { font-weight:700; color:#d8b4fe; background-color:#13121a; position:sticky; left:0; z-index:1; white-space:nowrap; }
  tbody td.active-day-col { background-color:rgba(168,85,247,.09) !important; }
  tbody tr.active-row td:first-child { background:#3b0764; color:#fff; border-right:2px solid #e879f9; }
  tbody td.active-now-cell { background:linear-gradient(135deg,rgba(162,28,175,.48),rgba(109,40,217,.52)) !important; box-shadow:inset 0 0 0 2px #f0abfc; color:#fff; }
  .now-badge { display:inline-block; background:#e879f9; color:#140a24; font-size:.65rem; font-weight:900; padding:1px 6px; border-radius:4px; text-transform:uppercase; margin-bottom:3px; }
  .tag-study { background-color:var(--study-bg) !important; padding:0; }
  .study-btn { width:100%; height:100%; padding:8px 10px; background:transparent; border:1px solid rgba(168,85,247,.35); color:inherit; font:inherit; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .study-btn:hover { background-color:rgba(147,51,234,.35); border-color:#e879f9; }
  .kicker { display:block; font-family:ui-monospace,monospace; font-size:.68rem; font-weight:800; color:#e879f9; margin-bottom:2px; }
  .tag-free { background-color:var(--free-bg) !important; }
  .tag-exercise { background-color:var(--exercise-bg) !important; }
  .tag-clean { background-color:var(--clean-bg) !important; }
  .tag-sleep { background-color:var(--sleep-bg) !important; }
  .sub { display:block; font-size:.73rem; color:var(--text-muted); margin-top:2px; }
  .tips { display:flex; flex-wrap:wrap; gap:10px; margin-top:14px; }
  .tip-pill { flex:1 1 260px; background:#15141e; border:1px solid var(--border); border-radius:12px; padding:10px 14px; font-size:.8rem; color:var(--text-muted); }
  .tip-pill strong { color:var(--candy-soft); }
  .modal-overlay { display:none; position:fixed; inset:0; background:rgba(6,5,10,.84); backdrop-filter:blur(6px); z-index:999; align-items:center; justify-content:center; padding:16px; }
  .modal-overlay.open { display:flex; }
  .modal-card { background:linear-gradient(145deg,#181426,#12101a); border:1px solid #581c87; border-radius:18px; max-width:740px; width:100%; max-height:90vh; overflow-y:auto; padding:22px; box-shadow:0 20px 50px rgba(0,0,0,.85); }
  .modal-header { display:flex; justify-content:space-between; align-items:center; gap:12px; border-bottom:1px solid #2b2440; padding-bottom:12px; }
  .modal-title { font-size:1.15rem; font-weight:800; color:#f5d0fe; }
  .modal-close { background:#261c3d; color:#f5d0fe; border:1px solid #4c1d95; width:32px; height:32px; border-radius:8px; font-weight:800; cursor:pointer; }
  .modal-close:hover { background:#6d28d9; color:#fff; }
  .modal-body { margin-top:16px; }
  .topic-grid { display:flex; flex-wrap:wrap; gap:10px; }
  .topic-card { flex:1 1 220px; background:rgba(124,58,237,.24); border:1px solid #a855f7; border-radius:12px; padding:14px 16px; color:#f5d0fe; font-weight:800; font-size:.9rem; cursor:pointer; transition:.15s; text-align:left; font-family:inherit; }
  .topic-card:hover { background:rgba(168,85,247,.4); border-color:#f0abfc; }
  .tabs { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px; border-bottom:1px solid var(--border); padding-bottom:10px; }
  .tab-btn { background:#1e1830; color:#c4b5fd; border:1px solid #3b285c; padding:7px 12px; border-radius:10px; font-size:.78rem; font-weight:800; cursor:pointer; white-space:nowrap; }
  .tab-btn.active { background:#7c3aed; color:#fff; border-color:#e879f9; }
  .tab-btn.locked { opacity:.45; cursor:not-allowed; }
  .box { background:rgba(20,18,30,.95); border:1px solid #2e2447; border-radius:12px; padding:14px; font-size:.86rem; }
  .t2-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:6px; margin-top:8px; font-family:ui-monospace,monospace; font-variant-numeric:tabular-nums; }
  .t2-item { background:#1a152b; border:1px solid #352754; padding:6px 10px; border-radius:8px; text-align:center; color:#f5d0fe; font-weight:700; }
  .btn-go { background:linear-gradient(90deg,#9333ea,#c026d3); color:#fff; border:none; padding:9px 16px; border-radius:10px; font-weight:800; font-size:.82rem; cursor:pointer; margin-top:10px; white-space:nowrap; }
  .btn-sec { background:#261c3d; color:#f5d0fe; border:1px solid #4c1d95; padding:8px 13px; border-radius:10px; font-weight:800; font-size:.78rem; cursor:pointer; white-space:nowrap; }
  .btn-sec:hover { border-color:#e879f9; }
  .ans-input { background:#120f1d; border:2px solid #6d28d9; color:#fff; font-size:1.15rem; font-weight:800; padding:8px 12px; border-radius:10px; width:130px; text-align:center; outline:none; font-variant-numeric:tabular-nums; }
  .opt-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; margin-top:10px; }
  .opt-btn { background:#211a36; color:#f5d0fe; border:1px solid #4c1d95; padding:10px; border-radius:10px; font-weight:800; font-size:.9rem; cursor:pointer; }
  .opt-btn:hover { background:#6d28d9; color:#fff; }
  .diploma { text-align:center; border:2px solid #e879f9; background:radial-gradient(circle,#2b154a,#140e24); padding:20px; border-radius:16px; }
  .fail-row { background:rgba(220,38,38,.14); border:1px solid rgba(239,68,68,.45); padding:8px 10px; border-radius:8px; margin-top:6px; font-size:.8rem; text-align:left; }
  .hist-row { display:flex; justify-content:space-between; align-items:center; background:#1a152b; border:1px solid #352754; padding:9px 12px; border-radius:10px; margin-bottom:6px; font-size:.82rem; }
  .sel { background:#191429; color:#f4f3f8; border:1px solid #4c1d95; border-radius:8px; padding:7px 10px; font-size:.78rem; width:100%; }
  .week-bar { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; background:#141220; border:1px solid #3f2b63; border-radius:14px; padding:12px 18px; margin-bottom:14px; }
  .week-nav { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .week-badge { display:inline-block; background:rgba(124,58,237,.25); border:1px solid rgba(168,85,247,.6); color:#f0abfc; border-radius:6px; padding:2px 8px; font-size:.7rem; font-weight:800; }
  .day-date { display:block; font-family:ui-monospace,monospace; font-size:.66rem; font-weight:700; color:#a19bb5; text-transform:none; letter-spacing:0; margin-top:2px; }
  thead th.active-day-header .day-date { color:#f5d0fe; }
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <h1>Horario Semanal</h1>
      <p class="subtitle">Cada bloque morado abre su tema del Temario para estudiar, practicar, jugar y repasar aquí mismo</p>
    </div>
    <div class="header-actions">
      <button type="button" class="btn-go" style="margin:0;" onclick="openTemario()">📚 Temario (350)</button>
      <button type="button" class="btn-go" style="margin:0;" onclick="openPlan()">🗓️ Plan 9 meses</button>
      <button type="button" class="btn-go" style="margin:0;" onclick="openStats()">📊 Estadísticas</button>
      <button type="button" class="btn-go" id="btnRep" style="margin:0;display:none;" onclick="openRepaso()">🔁 Repaso de hoy</button>
      <div class="widget-box live-clock"><span class="widget-main" id="liveClockTime">00:00:00</span><span class="widget-sub" id="liveClockDate">Cargando fecha...</span></div>
    </div>
  </header>
  <div class="prog-card">
    <div class="prog-top">
      <span id="progLabel">🚀 Avance del Temario en el Horario: 0 / 350 pasos</span>
      <div style="display:flex;align-items:center;gap:12px;">
        <button type="button" id="btnResetPins" style="display:none;background:none;border:none;color:#c4b5fd;font-size:.74rem;font-weight:700;text-decoration:underline;cursor:pointer;" onclick="resetAllPins()">Restablecer automático</button>
        <span id="progPct" style="color:#e879f9;">0%</span>
      </div>
    </div>
    <div class="prog-track"><div class="prog-fill" id="progFill"></div></div>
    <p id="progStageInfo" style="font-size:.74rem;color:#a19bb5;margin-top:6px;"></p>
  </div>
  <div class="week-bar">
    <div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:.86rem;font-weight:800;color:#f5d0fe;">
        <span id="wkTitle" style="font-family:ui-monospace,monospace;">📅 Semana 1</span>
        <span class="week-badge" id="wkCurrentBadge">Semana actual</span>
      </div>
      <p id="wkSub" style="font-size:.76rem;color:#c4b5fd;margin-top:4px;"></p>
    </div>
    <div class="week-nav">
      <button type="button" class="btn-sec" id="wkPrev" onclick="changeWeek(-1)">◀ Anterior</button>
      <button type="button" class="btn-go" id="wkToday" style="margin:0;display:none;" onclick="goTodayWeek()">Hoy</button>
      <button type="button" class="btn-sec" id="wkNext" onclick="changeWeek(1)">Siguiente ▶</button>
      <select id="wkSelect" class="sel" style="width:auto;max-width:275px;font-weight:700;" aria-label="Seleccionar semana"></select>
      <select id="wkCourseSelect" class="sel" style="width:auto;max-width:190px;font-weight:700;color:#e879f9;" aria-label="Ir al inicio de un curso"></select>
    </div>
  </div>
  <div class="table-wrapper">
    <table id="scheduleTable">
      <thead><tr><th>Hora</th><th data-day="1">Lunes<span class="day-date" id="dd0"></span></th><th data-day="2">Martes<span class="day-date" id="dd1"></span></th><th data-day="3">Miércoles<span class="day-date" id="dd2"></span></th><th data-day="4">Jueves<span class="day-date" id="dd3"></span></th><th data-day="5">Viernes<span class="day-date" id="dd4"></span></th><th data-day="6">Sábado<span class="day-date" id="dd5"></span></th><th data-day="0">Domingo<span class="day-date" id="dd6"></span></th></tr></thead>
      <tbody id="schedBody"></tbody>
    </table>
  </div>
  <div class="tips">
    <div class="tip-pill"><strong>🚿 Regla Calor Pisco:</strong> Ducha rápida 5m al despertar + ducha completa 6:25 PM después de limpiar (nunca antes).</div>
    <div class="tip-pill"><strong>🗑️ Ollas + Gabinetes: En almuerzo (Mar/Vie) o cena (Lun/Jue/Dom) y botar la basura juntos 8:00 PM.</strong> Trastes se lavan apenas terminas de almorzar/cenar y basura orgánica sale 8:00 PM.</div>
    <div class="tip-pill"><strong>☀️ Limpieza (6:10 PM Lun–Vie / 4:30 PM Sáb–Dom) + Botar basura juntos 8:00 PM.</strong> Tareas físicas movidas a las 6:00 PM o 4:30 PM cuando baja el calor.</div>
  </div>
</div>
<div class="modal-overlay" id="studyModal" onclick="if(event.target===this) closeModal()">
  <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="mTitle">
    <div class="modal-header"><div class="modal-title" id="mTitle">Título del Bloque</div><button type="button" class="modal-close" aria-label="Cerrar ventana" onclick="closeModal()">✕</button></div>
    <div class="modal-body" id="mBody"></div>
  </div>
</div>

<script>
  const c = (cls, emo, t, s) => [cls, emo + ' <strong>' + t + '</strong>' + (s ? '<span class="sub">' + s + '</span>' : ''), t];
  const arrow = t => ['', t, ''];
  const x = (n, cell) => Array(n).fill(cell);
  const ST = 'tag-study', FR = 'tag-free', EX = 'tag-exercise', CL = 'tag-clean', SL = 'tag-sleep';
  const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const ROWS = [
    [420,480,'7:00 – 8:00 AM',[...x(5,c('','🌅','Despertar 7:00','Ventilar + Ducha fría 5m + Desayuno')),c('','🛏️','Despertar 8:00','Ducha fresca + Desayuno'),c('','🛏️','Despertar 8:00','Quitar sábanas + Desayuno')]],
    [480,525,'8:00 – 8:45 AM',[c(ST,'🔢','Tabla 2','Aritmética'),c(ST,'➕','Números Negativos','Álgebra'),c(ST,'🍕','Fracciones','Aritmética'),c(ST,'⚖️','Despejar X','Álgebra'),c(ST,'🎯','Repaso de la Semana','Aritmética + Álgebra'),c(ST,'🏆','Test Semanal','8:30–9:30 (Nota /20)'),c(CL,'🧺','Lavar Sábanas','8:45–10:30 (Sol temprano)')]],
    [525,545,'8:45 – 9:05 AM',[...x(5,c(FR,'💧','Pausa + Agua','Hidratar (20m)')),arrow('⬇️ (sigue test)'),arrow('⬇️ (sigue lavado)')]],
    [545,590,'9:05 – 9:50 AM',[c(ST,'📖','Sustantivo y Verbo','Lenguaje'),c(ST,'✍️','Adjetivo y Adverbio','Lenguaje'),c(ST,'🧩','Sujeto y Predicado','Lenguaje'),c(ST,'📚','Idea Principal','Lenguaje'),c(ST,'💻','Algoritmos + Inglés','RM'),c(ST,'📊','Ver Progreso','9:30–10:15 (Corregir)'),arrow('⬇️ (tender al sol)')]],
    [590,780,'9:50 – 1:00 PM',[...x(5,c(FR,'🎮','Libre Mañana','Premio 3h 10m')),c(EX,'💪','Calistenia Full','10:30 – 12:30 PM'),c(FR,'🎮','Libre Mañana','10:30 – 1:00 PM')]],
    [780,885,'1:00 – 2:45 PM',[...x(5,c('','🍽️','Almuerzo + Trastes','Lavar al toque (evita olor)')),c('','🚿','Ducha + Almuerzo','12:30 – 2:15 PM'),c('','🍽️','Almuerzo + Trastes','1:00 – 2:30 PM')]],
    [885,975,'2:45 – 4:15 PM',[...x(5,c(FR,'🎮','Libre Sombra','Hora pico calor (1h 30m)')),c(FR,'🎮','Libre Sombra','2:15 – 4:30 PM'),c(FR,'🎮','Libre Sombra','2:30 – 4:30 PM')]],
    [975,1020,'4:15 – 5:00 PM',[c(ST,'🧠','Suma Mental','Aritmética'),c(ST,'🔁','Práctica Martes','Refuerzo'),c(ST,'🔁','Práctica Miércoles','Refuerzo'),c(ST,'🔁','Práctica Jueves','Refuerzo'),c(FR,'🎉','Tarde Libre','Premio semanal'),c(CL,'🧹','Limpieza','Patio cocina, estufa, mesa comedor y escaleras'),c(CL,'🛏️','Limpieza','Ollas cena, baño 2do, trapear clorox, ventanas')]],
    [1020,1080,'5:00 – 6:00 PM',[c(EX,'💪','Calistenia','Empuje + Core'),c(EX,'💪','Calistenia','L-Sit + Core'),c(EX,'💪','Calistenia','Tirón'),c(EX,'💪','Calistenia','Piernas + Movilidad'),c(EX,'💪','Calistenia','Full Body'),arrow('⬇️ (sigue limpieza)'),c(FR,'🎮','Libre Tarde','5:30 – 7:00 PM')]],
    [1080,1105,'6:00 – 6:25 PM',[c(CL,'🧹','Cuarto + Ropa Sudada','Tender/lavar ropa + orden'),c(CL,'🧹','Escaleras + Pasadizo','Barrer + trapear fresco'),c(CL,'🧹','Estufa + Mesones','Cocina sin grasa'),c(CL,'🧹','Sala + Comedor','Barrer + trapear fresco'),c(CL,'🧹','Escaleras + Pasadizo','Barrer + trapear fresco'),c(FR,'🎮','Libre','6:00 – 7:00 PM'),arrow('⬇️ (sigue libre)')]],
    [1105,1130,'6:25 – 6:50 PM',[...x(5,c('','🚿','Ducha Post-Entreno','Quitar sudor + ropa limpia')),...x(2,c('','🚿','Ducha Fresca','6:30 – 7:00 PM'))]],
    [1130,1170,'6:50 – 7:30 PM',[...x(5,c(FR,'🍎','Snack + Fresco','40m descanso')),...x(2,c('','🍽️','Cena','7:00 – 8:00 PM'))]],
    [1170,1200,'7:30 – 8:00 PM',[...x(5,c('','🍲','Cena')),...x(2,arrow('⬇️ (sigue cena)'))]],
    [1200,1215,'8:00 – 8:15 PM',[...x(5,c(CL,'🗑️','Trastes + Basura','Sacar orgánicos (evita moscas)')),...x(2,c(CL,'🗑️','Trastes + Basura','Dejar cocina limpia'))]],
    [1215,1320,'8:15 – 10:00 PM',[...x(4,c(FR,'🎮','Libre Noche','Ocio fresco (1h 45m)')),c(FR,'🎮','Libre Noche','Ocio viernes (1h 45m)'),...x(2,c(FR,'🎮','Libre Noche','8:15 – 10:00 PM'))]],
    [1320,1350,'10:00 – 10:30 PM',[...x(5,c('','🪥','Enjuague + Higiene','Dientes + cara fresca + música')),...x(2,c('','🛏️','Higiene + Sueño'))]],
    [1350,1860,'10:30 PM',[...x(5,c(SL,'💤','DORMIR','Cuarto ventilado (8h 30m)')),c(SL,'💤','DORMIR','Cuarto ventilado (9h 30m)'),c(SL,'💤','DORMIR','Cuarto ventilado (8h 30m)')]]
  ];

  function lsGet(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  const escHtml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

  const TEMARIO = ${temarioJson};
  const GUIDES = ${guidesJson};
  const FLAT_STEPS = [];
  const STEP_MAP = {};
  TEMARIO.forEach(cObj => cObj.sections.forEach(sec => sec.items.forEach(it => {
    const entry = { step: it.step, title: it.title, stageId: cObj.id, stageLabel: cObj.stageLabel, stageName: cObj.name, emoji: cObj.emoji, sectionHeading: sec.heading || '' };
    FLAT_STEPS.push(entry);
    STEP_MAP[it.step] = entry;
  })));
  const STEM_STEPS = FLAT_STEPS.filter(s => s.step >= 1 && s.step <= 279);
  const HUM_STEPS = FLAT_STEPS.filter(s => s.step >= 280 && s.step <= 350);
  const TOTAL_WEEKS = Math.max(Math.ceil(STEM_STEPS.length / 5), Math.ceil(HUM_STEPS.length / 5));
  const MONTHS_ES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const clampWeek = w => Math.max(0, Math.min(TOTAL_WEEKS - 1, Math.floor(Number(w) || 0)));
  const getWeekIndexForDate = d => {
    const dt = d || new Date();
    const startUtc = Date.UTC(2026, 11, 14);
    const targetUtc = Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
    return clampWeek(Math.floor((targetUtc - startUtc) / 864e5 / 7));
  };
  const getWeekDayDate = (w, col) => new Date(2026, 11, 14 + clampWeek(w) * 7 + col, 12, 0, 0, 0);
  const fmtShortDate = d => d.getDate() + ' ' + MONTHS_ES[d.getMonth()];
  const fmtWeekRange = (a, b) => {
    const sy = a.getFullYear() === b.getFullYear(), sm = sy && a.getMonth() === b.getMonth();
    if (sm) return a.getDate() + ' – ' + b.getDate() + ' ' + MONTHS_ES[b.getMonth()] + ' ' + b.getFullYear();
    if (sy) return fmtShortDate(a) + ' – ' + fmtShortDate(b) + ' ' + b.getFullYear();
    return fmtShortDate(a) + ' ' + a.getFullYear() + ' – ' + fmtShortDate(b) + ' ' + b.getFullYear();
  };
  const summarizeRange = (list, fb) => !list.length ? fb : (list[0].step === list[list.length-1].step ? '#' + list[0].step : '#' + list[0].step + '–#' + list[list.length-1].step);
  const getWeekSummary = w => {
    const sw = clampWeek(w), sDate = getWeekDayDate(sw, 0), eDate = getWeekDayDate(sw, 6);
    const stem = STEM_STEPS.slice(sw * 5, sw * 5 + 5), hum = HUM_STEPS.slice(sw * 5, sw * 5 + 5);
    const seen = new Set(), stages = [];
    [...stem, ...hum].forEach(x => { if (!seen.has(x.stageName)) { seen.add(x.stageName); stages.push(x.emoji + ' ' + x.stageName); } });
    return {
      weekIdx: sw, weekNumber: sw + 1, totalWeeks: TOTAL_WEEKS,
      rangeLabel: fmtWeekRange(sDate, eDate),
      dayDates: [0,1,2,3,4,5,6].map(c => fmtShortDate(getWeekDayDate(sw, c))),
      stemRange: summarizeRange(stem, 'Completado (#279)'),
      humRange: summarizeRange(hum, 'Completado (#350)'),
      coursesLabel: stages.length ? stages.join(' · ') : 'Repaso general UNI'
    };
  };

  let gameTimer = null, blockTimer = null, blockSecsLeft = 2700, blockRunning = false;
  let selectedWeekIdx = getWeekIndexForDate(new Date());
  let prevAutoWeekIdx = selectedWeekIdx;
  let st = lsGet('study_prog_v2', null) || { t2: { g1:false, g2:false, ex:false }, sum: { g1:false, g2:false, ex:false }, neg: { g1:false, g2:false, ex:false }, mental: { g1:false, g2:false, ex:false } };
  if (!st.mental) st.mental = { g1:false, g2:false, ex:false };
  let satScores = lsGet('sat_scores_v1', []);
  let tm = lsGet('temario_v1', {});
  let pins = (() => {
    const raw = lsGet('schedule_temario_v1', {});
    const fixed = lsGet('schedule_pin_fix_v2', 0) === 1;
    const out = {};
    if (raw && typeof raw === 'object') {
      Object.keys(raw).forEach(k => {
        if (!/^w\d+-\d+-\d+$/.test(k)) return;
        const v = raw[k];
        if (!v || typeof v.step !== 'number') return;
        const col = +k.split('-')[1];
        if (!fixed && col === 0 && v.step >= 333 && v.step <= 350) return;
        out[k] = { step: v.step };
      });
    }
    if (!fixed || Object.keys(out).length !== Object.keys(raw || {}).length) {
      lsSet('schedule_temario_v1', out);
      if (!fixed) lsSet('schedule_pin_fix_v2', 1);
    }
    return out;
  })();
  let topicStudy = lsGet('topic_study_v1', {});
  const REVD = [1, 3, 7, 14, 30];
  let RUTA = lsGet('ruta_v1', {}), LOG = lsGet('log_v1', []);

  const stageItems = cObj => cObj.sections.flatMap(sec => sec.items);
  const tmStageDone = cObj => stageItems(cObj).filter(it => !!tm['step_' + it.step]).length;
  const tmTotalCount = () => TEMARIO.reduce((acc, cObj) => acc + stageItems(cObj).length, 0);
  const tmTotalDone = () => TEMARIO.reduce((acc, cObj) => acc + tmStageDone(cObj), 0);

  const WEEKDAY_SLOTS = [
    [0,480,'stem'],[1,480,'stem'],[2,480,'stem'],[3,480,'stem'],[4,480,'stem'],
    [0,545,'humanities'],[1,545,'humanities'],[2,545,'humanities'],[3,545,'humanities'],[4,545,'humanities'],
    [0,975,'practice'],[1,975,'practice'],[2,975,'practice'],[3,975,'practice']
  ];

  function resolveWeeklySlots(weekIdx) {
    const sw = clampWeek(weekIdx === undefined ? selectedWeekIdx : weekIdx);
    const res = {};
    const getPin = (col, smin) => {
      const pk = 'w' + sw + '-' + col + '-' + smin;
      return { pk, p: pins[pk] || null };
    };
    WEEKDAY_SLOTS.forEach(([col, smin, tr]) => {
      if (tr === 'practice') return;
      const k = col + '-' + smin, { pk, p } = getPin(col, smin), ps = p ? STEP_MAP[p.step] : null;
      if (ps) { res[k] = { slotKey: k, pinKey: pk, track: tr, mode: 'manual', primaryStep: ps, practiceSteps: [], isCompleted: !!tm['step_'+ps.step] }; return; }
      const off = sw * 5 + col;
      const picked = tr === 'stem' ? (STEM_STEPS[off] || null) : (HUM_STEPS[off] || null);
      res[k] = { slotKey: k, pinKey: pk, track: tr, mode: picked ? 'auto' : 'completed', completedTrack: picked ? null : tr, primaryStep: picked, practiceSteps: [], isCompleted: picked ? !!tm['step_'+picked.step] : true };
    });
    WEEKDAY_SLOTS.forEach(([col, smin, tr]) => {
      if (tr !== 'practice') return;
      const k = col + '-' + smin, { pk, p } = getPin(col, smin), ps = p ? STEP_MAP[p.step] : null;
      if (ps) { res[k] = { slotKey: k, pinKey: pk, track: 'practice', mode: 'manual', primaryStep: ps, practiceSteps: [], isCompleted: !!tm['step_'+ps.step] }; return; }
      const m1 = res[col + '-480'] && res[col + '-480'].primaryStep;
      const m2 = res[col + '-545'] && res[col + '-545'].primaryStep;
      const list = [m1, m2].filter(Boolean);
      res[k] = { slotKey: k, pinKey: pk, track: 'practice', mode: list.length ? 'practice' : 'completed', completedTrack: list.length ? null : 'stem', primaryStep: list[0] || null, practiceSteps: list, isCompleted: !list.length || list.every(s => !!tm['step_'+s.step]) };
    });
    return res;
  }

  function initWeekSelectors() {
    const wsEl = document.getElementById('wkSelect'), csEl = document.getElementById('wkCourseSelect');
    if (wsEl && !wsEl.options.length) {
      let opts = '';
      for (let w = 0; w < TOTAL_WEEKS; w++) {
        const s = getWeekSummary(w);
        opts += '<option value="' + w + '">Sem ' + s.weekNumber + ' (' + s.dayDates[0] + ') · ' + s.stemRange + ' | ' + s.humRange + '</option>';
      }
      wsEl.innerHTML = opts;
      wsEl.onchange = () => { selectedWeekIdx = clampWeek(+wsEl.value); renderWeekBar(); renderSchedule(); };
    }
    if (csEl && !csEl.options.length) {
      let copts = '<option value="">Ir a curso...</option>';
      TEMARIO.forEach(cObj => {
        const fs = (cObj.sections[0] && cObj.sections[0].items[0] && cObj.sections[0].items[0].step) || 1;
        const list = fs >= 280 ? HUM_STEPS : STEM_STEPS;
        const idx = Math.max(0, list.findIndex(x => x.step === fs));
        const sw = Math.floor(idx / 5);
        copts += '<option value="' + sw + '">' + cObj.emoji + ' ' + escHtml(cObj.name) + ' (Sem ' + (sw + 1) + ')</option>';
      });
      csEl.innerHTML = copts;
      csEl.onchange = () => { if (csEl.value !== '') { selectedWeekIdx = clampWeek(+csEl.value); csEl.value = ''; renderWeekBar(); renderSchedule(); } };
    }
  }

  function renderWeekBar() {
    initWeekSelectors();
    const curW = getWeekIndexForDate(new Date()), s = getWeekSummary(selectedWeekIdx);
    document.getElementById('wkTitle').textContent = '📅 Semana ' + s.weekNumber + ' de ' + s.totalWeeks + ' · ' + s.rangeLabel;
    document.getElementById('wkSub').innerHTML = '8:00 AM: <strong style="color:#f5d0fe;">' + s.stemRange + '</strong> · 9:05 AM: <strong style="color:#f5d0fe;">' + s.humRange + '</strong> <span style="color:#a19bb5;">· ' + escHtml(s.coursesLabel) + '</span>';
    document.getElementById('wkCurrentBadge').style.display = selectedWeekIdx === curW ? '' : 'none';
    const todayBtn = document.getElementById('wkToday');
    if (todayBtn) { todayBtn.style.display = selectedWeekIdx === curW ? 'none' : ''; todayBtn.textContent = 'Hoy (Sem ' + (curW + 1) + ')'; }
    document.getElementById('wkPrev').disabled = selectedWeekIdx <= 0;
    document.getElementById('wkNext').disabled = selectedWeekIdx >= TOTAL_WEEKS - 1;
    document.getElementById('wkSelect').value = String(selectedWeekIdx);
    s.dayDates.forEach((lbl, i) => { const el = document.getElementById('dd' + i); if (el) el.textContent = lbl; });
  }

  window.changeWeek = delta => { selectedWeekIdx = clampWeek(selectedWeekIdx + delta); renderWeekBar(); renderSchedule(); };
  window.goTodayWeek = () => { selectedWeekIdx = getWeekIndexForDate(new Date()); renderWeekBar(); renderSchedule(); };

  function renderSchedule() {
    renderWeekBar();
    const resolved = resolveWeeklySlots(selectedWeekIdx);
    document.getElementById('schedBody').innerHTML = ROWS.map(([s, e, label, cells]) =>
      '<tr data-start="' + s + '" data-end="' + e + '"><td>' + label + '</td>' +
      cells.map(([cls, html, title], idx) => {
        if (cls === ST) {
          const sk = idx + '-' + s, slot = resolved[sk];
          let inner = html;
          if (slot) {
            if (slot.mode === 'practice' && slot.practiceSteps.length) {
              const nums = slot.practiceSteps.map(ps => '#' + ps.step).join(' + ');
              const titles = slot.practiceSteps.map(ps => escHtml(ps.title)).join(' · ');
              inner = '<span class="kicker">🔁 Práctica del día' + (slot.isCompleted ? ' · ✔' : '') + '</span><strong>Refuerzo ' + nums + '</strong><span class="sub">' + titles + '</span>';
            } else if (slot.primaryStep) {
              const ps = slot.primaryStep;
              inner = '<span class="kicker">' + ps.emoji + ' #' + ps.step + ' · ' + (slot.mode === 'manual' ? 'Fijado' : 'Automático') + (slot.isCompleted ? ' · ✔' : '') + '</span><strong>' + escHtml(ps.title) + '</strong><span class="sub">' + escHtml(ps.stageName) + '</span>';
            } else if (slot.completedTrack === 'humanities') {
              inner = '<span class="kicker">🏆 Letras (#280–#350)</span><strong>Letras completado</strong><span class="sub">Repaso general (Etapas 9–13)</span>';
            } else {
              inner = '<span class="kicker">🏆 Ciencias (#1–#279)</span><strong>Ciencias completado</strong><span class="sub">Repaso final UNI (Etapas 1–8)</span>';
            }
          }
          return '<td class="' + cls + '"><button type="button" class="study-btn" data-col="' + idx + '" data-start="' + s + '" data-label="' + escHtml(label) + '" data-day="' + DAYS[idx] + '" data-title="' + escHtml(title) + '">' + inner + '</button></td>';
        }
        return '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</td>';
      }).join('') + '</tr>'
    ).join('');
    document.querySelectorAll('.study-btn').forEach(btn => btn.addEventListener('click', () =>
      openStudyBlock(+btn.dataset.col, +btn.dataset.start, btn.dataset.label, btn.dataset.day, btn.dataset.title)
    ));
    updateLiveSchedule();
  }

  function getActiveStageInfo() {
    for (const cObj of TEMARIO) {
      const items = stageItems(cObj);
      const d = tmStageDone(cObj);
      const first = items.find(it => !tm['step_' + it.step]);
      if (first) return { cObj, d, total: items.length, next: STEP_MAP[first.step] };
    }
    const last = TEMARIO[TEMARIO.length - 1], li = stageItems(last);
    return { cObj: last, d: li.length, total: li.length, next: null };
  }

  function updateProgressUI() {
    lsSet('study_prog_v2', st);
    const done = tmTotalDone(), tot = tmTotalCount(), pct = tot ? Math.round(done / tot * 100) : 0;
    document.getElementById('progFill').style.width = pct + '%';
    document.getElementById('progPct').textContent = pct + '%';
    document.getElementById('progLabel').textContent = '🚀 Avance del Temario en el Horario: ' + done + ' / ' + tot + ' pasos' + (pct === 100 ? ' 🏆 ¡COMPLETADO!' : '');
    const stInfo = getActiveStageInfo();
    document.getElementById('progStageInfo').innerHTML = 'Etapa activa: <strong style="color:#d8b4fe;">' + stInfo.cObj.emoji + ' ' + stInfo.cObj.stageLabel + ': ' + escHtml(stInfo.cObj.name) + '</strong> (' + stInfo.d + '/' + stInfo.total + ')' + (stInfo.next ? ' · Próximo en Ciencias: #' + stInfo.next.step + ' ' + escHtml(stInfo.next.title) : '');
    const pinCount = Object.keys(pins).length, rBtn = document.getElementById('btnResetPins');
    if (rBtn) { rBtn.style.display = pinCount ? '' : 'none'; rBtn.textContent = 'Restablecer automático (' + pinCount + ')'; }
    renderSchedule();
    updRep();
  }

  window.resetAllPins = () => { pins = {}; lsSet('schedule_temario_v1', pins); updateProgressUI(); };

  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const dkey = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  function logAdd(e) { LOG.push(Object.assign({ ts: Date.now() }, e)); if (LOG.length > 2000) LOG = LOG.slice(-2000); lsSet('log_v1', LOG); }

  function makeNumQ(q, ans, hint, allowNeg, offs) {
    const offsets = offs || [-10, -4, -2, -1, 1, 2, 4, 10];
    const opts = new Set([String(ans)]);
    let g = 0;
    while (opts.size < 4 && g++ < 120) {
      const off = offsets[rnd(0, offsets.length - 1)] + (g > 30 ? rnd(-8, 8) : 0);
      const cand = ans + off;
      if (cand !== ans && (allowNeg || cand >= 0)) opts.add(String(cand));
    }
    let fb = ans + 1; while (opts.size < 4) opts.add(String(fb++));
    return { q, opts: shuf([...opts]), ans: String(ans), hint, inputType: 'number' };
  }

  function genProcTopicQ(step) {
    if (step === 1) { const n = rnd(1,12); return makeNumQ('2 × ' + n + ' = ?', 2*n, 'El doble de ' + n); }
    if (step === 2) { const n = rnd(2,25); return makeNumQ('10 × ' + n + ' = ?', 10*n, 'Agrega un cero a ' + n, false, [-10,-5,5,10,20,90]); }
    if (step === 3) { const n = rnd(2,12); return makeNumQ('5 × ' + n + ' = ?', 5*n, 'Mitad de ' + (10*n)); }
    if (step >= 4 && step <= 10) { const map = {4:4,5:3,6:9,7:6,8:8,9:7,10:rnd(3,9)}; const a = map[step], b = rnd(2,12); return makeNumQ(a + ' × ' + b + ' = ?', a*b, 'Calcula ' + a + ' × ' + b); }
    if (step === 11) { const n = rnd(2,15); return makeNumQ(n + '² = ?', n*n, n + ' × ' + n); }
    if (step === 12 || step === 13) { const a = rnd(2,9), b = rnd(2,10); return makeNumQ((a*b) + ' ÷ ' + a + ' = ?', b, a + ' × ' + b + ' = ' + (a*b)); }
    if (step >= 19 && step <= 23) { const a = rnd(14, 95), b = rnd(12, 85); return makeNumQ(a + ' + ' + b + ' = ?', a+b, 'Suma decenas y luego unidades'); }
    if (step >= 24 && step <= 27) { const b = rnd(15, 65), a = b + rnd(14, 65); return makeNumQ(a + ' − ' + b + ' = ?', a-b, 'Resta mentalmente'); }
    if (step === 47) { const a = rnd(2,14), b = rnd(2,14), m = rnd(0,2); if (m===0) return makeNumQ('−'+a+' − '+b+' = ?', -a-b, 'Dos deudas se suman', true); if (m===1) return makeNumQ('−'+a+' + '+b+' = ?', -a+b, 'Manda el signo del mayor', true); return makeNumQ('+'+a+' − '+b+' = ?', a-b, 'Manda el signo del mayor', true); }
    if (step === 48) { const a = rnd(2,9)*(Math.random()<.5?-1:1), b = rnd(2,9)*(Math.random()<.5?-1:1); return makeNumQ('('+a+') × ('+b+') = ?', a*b, 'Signos iguales (+), distintos (−)', true); }
    if (step === 51) { const a = rnd(2,6), x = rnd(2,12), b = rnd(1,10); return makeNumQ('Resuelve: '+a+'x + '+b+' = '+(a*x+b), x, 'Pasa '+b+' restando y divide entre '+a); }
    if (step === 107) { const a = rnd(2,6), b = rnd(2,5), c = rnd(2,a+b-1); return makeNumQ('Exponente de x en (x^'+a+'·x^'+b+')/x^'+c+':', a+b-c, 'Suma '+a+'+'+b+' y resta '+c); }
    if (step === 207) { const v1 = rnd(6,18), v2 = rnd(4,14), tt = rnd(3,9); return makeNumQ('Dos móviles a '+((v1+v2)*tt)+' m van al encuentro a '+v1+' y '+v2+' m/s. ¿Tiempo (s)?', tt, 't = d / (v1 + v2)'); }
    return null;
  }

  function genTopicQ(step) {
    const g = GUIDES[step], p = genProcTopicQ(step);
    if (p && (!g || !g.qs.length || Math.random() < 0.7)) return p;
    if (g && g.qs.length) {
      const tup = g.qs[rnd(0, g.qs.length - 1)];
      const set = new Set([tup.a]);
      (tup.w || []).forEach(w => { if (w && w !== tup.a) set.add(w); });
      let k = 1; while (set.size < 4) set.add('Opción ' + (k++));
      return { q: tup.q, opts: shuf([...set].slice(0, 4)), ans: tup.a, hint: tup.h || '', inputType: tup.t || 'choice' };
    }
    const meta = STEP_MAP[step];
    return { q: '¿A qué etapa pertenece "' + (meta ? meta.title : 'Paso ' + step) + '"?', opts: shuf([meta ? meta.stageName : 'Etapa', 'Física Cuántica', 'Astronomía', 'Diseño']), ans: meta ? meta.stageName : 'Etapa', hint: meta ? meta.stageLabel : '', inputType: 'choice' };
  }

  function buildTopicQuiz(step, n) {
    const g = GUIDES[step], out = [], seen = new Set();
    const curated = g && g.qs ? shuf(g.qs) : []; let ci = 0;
    for (let i = 0; i < n; i++) {
      const p = genProcTopicQ(step);
      if (p && !seen.has(p.q)) { seen.add(p.q); out.push(p); continue; }
      if (curated.length) {
        const tup = curated[ci % curated.length]; ci++;
        const set = new Set([tup.a]); (tup.w || []).forEach(w => { if (w && w !== tup.a) set.add(w); });
        let k = 1; while (set.size < 4) set.add('Opción ' + (k++));
        const tq = { q: tup.q, opts: shuf([...set].slice(0, 4)), ans: tup.a, hint: tup.h || '', inputType: tup.t || 'choice' };
        seen.add(tq.q); out.push(tq); continue;
      }
      out.push(genTopicQ(step));
    }
    return out;
  }

  const starsHtml = n => [1, 2, 3, 4, 5].map(i => '<span style="color:'+(i <= n ? '#f0abfc' : '#3b285c')+'">★</span>').join('');

  function openStudyBlock(colIdx, startMin, timeLabel, dayName, cellTitle) {
    clearInterval(gameTimer);
    if (dayName === 'Sábado' && cellTitle === 'Test Semanal') { openWeeklyTestIntro(); document.getElementById('studyModal').classList.add('open'); return; }
    if (dayName === 'Sábado' && cellTitle === 'Ver Progreso') { openWeeklyProgress(); document.getElementById('studyModal').classList.add('open'); return; }
    const resolved = resolveWeeklySlots(selectedWeekIdx), sk = colIdx + '-' + startMin, slot = resolved[sk];
    const step = (slot && (slot.primaryStep ? slot.primaryStep.step : (slot.practiceSteps[0] ? slot.practiceSteps[0].step : (slot.completedTrack === 'humanities' ? 350 : 279)))) || 1;
    const initTab = slot && slot.mode === 'practice' ? 'practicar' : (slot && slot.mode === 'completed' ? 'repasar' : 'estudiar');
    openTopicStudio(step, initTab, { dayName, timeLabel, slot });
  }

  function openTopicStudio(step, activeTab, slotCtx) {
    clearInterval(gameTimer); clearInterval(blockTimer); blockRunning = false; blockSecsLeft = 2700;
    const meta = STEP_MAP[step] || { step, title: 'Paso #' + step, emoji: '📘', stageId: TEMARIO[0].id, stageLabel: '', stageName: '', sectionHeading: '' };
    const g = GUIDES[step] || { s: 'Estudia los conceptos centrales de "' + meta.title + '".', r: 'Comprende primero la regla y luego practica sin mirar.', e: ['Ejemplo base del tema.', 'Ejercicio resuelto paso a paso.'], qs: [] };
    const key = 'step_' + step;
    if (!topicStudy[key]) topicStudy[key] = { errs: [] };
    const prog = topicStudy[key], isMastered = !!tm[key];
    document.getElementById('mTitle').textContent = meta.emoji + ' #' + step + ' · ' + meta.title;

    let tab = activeTab || 'estudiar', pickerOpen = false;
    const saveProg = () => lsSet('topic_study_v1', topicStudy);
    const b = document.getElementById('mBody');

    const renderStudio = () => {
      clearInterval(gameTimer);
      const isPin = !!(slotCtx && (slotCtx.slot.mode === 'manual' || pins[slotCtx.slot.pinKey]));
      const pairHtml = slotCtx && slotCtx.slot.practiceSteps && slotCtx.slot.practiceSteps.length > 1
        ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #261e3d;display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><span style="font-size:.74rem;color:#c4b5fd;font-weight:700;">Temas de hoy:</span>' +
          slotCtx.slot.practiceSteps.map(ps => '<button type="button" class="btn-sec" data-pstep="'+ps.step+'" style="padding:4px 9px;'+(ps.step===step?'background:#7c3aed;border-color:#e879f9;color:#fff;':'')+'">#'+ps.step+' · '+escHtml(ps.title)+'</button>').join('') + '</div>'
        : '';
      const slotControls = slotCtx
        ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #261e3d;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div style="display:flex;align-items:center;gap:8px;font-size:.76rem;color:#f0abfc;font-weight:800;"><span id="blkTimer">⏱️ Bloque '+slotCtx.dayName+': 45:00</span><button type="button" class="btn-sec" id="blkToggle" style="padding:4px 9px;">Iniciar 45m</button></div>' +
          '<div style="display:flex;gap:6px;">' + (isPin ? '<button type="button" class="btn-sec" id="blkUnpin" style="padding:4px 9px;">Volver a automático</button>' : '') + '<button type="button" class="btn-sec" id="blkPick" style="padding:4px 9px;">'+(pickerOpen?'Ocultar selector':'Cambiar tema del bloque')+'</button></div></div>'
        : '';
      const pickerHtml = slotCtx && pickerOpen
        ? '<div style="margin-top:10px;background:#110e1b;border:1px solid #3b285c;border-radius:10px;padding:10px;"><p style="font-size:.74rem;color:#f0abfc;font-weight:700;margin-bottom:6px;">Elegir tema del Temario (1–350):</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><select id="pkStage" class="sel">' + TEMARIO.map(cObj => '<option value="'+cObj.id+'" '+(cObj.id===meta.stageId?'selected':'')+'>'+cObj.stageLabel+': '+escHtml(cObj.name)+'</option>').join('') + '</select><select id="pkStep" class="sel"></select></div><div style="text-align:right;margin-top:8px;"><button type="button" class="btn-go" id="pkApply" style="margin:0;padding:6px 12px;font-size:.76rem;">Fijar en este bloque</button></div></div>'
        : '';

      const hdr = '<div class="box" style="margin-bottom:12px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
        '<div><div style="font-size:.74rem;color:#c4b5fd;"><strong style="color:#e879f9;">Paso #'+step+' de 350</strong> · '+meta.emoji+' '+meta.stageLabel+': '+escHtml(meta.stageName)+(meta.sectionHeading?' · '+escHtml(meta.sectionHeading):'')+'</div>' +
        '<div style="font-size:1.05rem;font-weight:800;color:#fff;margin-top:2px;">'+escHtml(meta.title)+'</div>' +
        '<div style="font-size:.74rem;color:#a19bb5;margin-top:2px;">'+(prog.lastStars?starsHtml(prog.lastStars)+' · ':'')+'Errores guardados: '+prog.errs.length+'</div></div>' +
        '<label style="display:flex;align-items:center;gap:6px;background:#1c1530;border:1px solid #4c1d95;padding:6px 10px;border-radius:10px;font-size:.76rem;font-weight:700;cursor:pointer;"><input type="checkbox" disabled id="stMaster" '+(tm[key]?'checked':'')+' style="accent-color:#e879f9;width:15px;height:15px;"><span>Marcar dominado</span></label>' +
        '</div>' + pairHtml + slotControls + pickerHtml + '</div>';

      const nav = '<div class="tabs">' +
        '<button type="button" class="tab-btn '+(tab==='estudiar'?'active':'')+'" data-t="estudiar">1. Estudiar '+(prog.studied?'✔':'')+'</button>' +
        '<button type="button" class="tab-btn '+(tab==='practicar'?'active':'')+'" data-t="practicar">2. Practicar '+(prog.practiced?'✔':'')+'</button>' +
        '<button type="button" class="tab-btn '+(tab==='minijuegos'?'active':'')+'" data-t="minijuegos">3. Minijuegos '+(prog.g1&&prog.g2?'✔':'')+'</button>' +
        '<button type="button" class="tab-btn '+(tab==='repasar'?'active':'')+'" data-t="repasar">4. Repasar y Test '+(prog.passedAt?'✔':'')+'</button>' +
        '</div>';

      b.innerHTML = hdr + nav + '<div id="stBody"></div>';

      document.getElementById('stMaster').onchange = e => {
        if (e.target.checked) tm[key] = 1; else delete tm[key];
        lsSet('temario_v1', tm); updateProgressUI();
      };
      b.querySelectorAll('.tab-btn').forEach(btn => btn.onclick = () => { tab = btn.dataset.t; renderStudio(); });
      b.querySelectorAll('[data-pstep]').forEach(btn => btn.onclick = () => openTopicStudio(+btn.dataset.pstep, tab, slotCtx));

      if (slotCtx) {
        const updateClk = () => {
          const el = document.getElementById('blkTimer');
          if (el) el.textContent = '⏱️ Bloque ' + slotCtx.dayName + ': ' + String(Math.floor(blockSecsLeft/60)).padStart(2,'0') + ':' + String(blockSecsLeft%60).padStart(2,'0');
        };
        updateClk();
        document.getElementById('blkToggle').onclick = () => {
          blockRunning = !blockRunning;
          document.getElementById('blkToggle').textContent = blockRunning ? 'Pausar' : 'Iniciar 45m';
          clearInterval(blockTimer);
          if (blockRunning) blockTimer = setInterval(() => { if (blockSecsLeft > 0) blockSecsLeft--; else { clearInterval(blockTimer); blockRunning = false; } updateClk(); }, 1000);
        };
        const unpinEl = document.getElementById('blkUnpin');
        if (unpinEl) unpinEl.onclick = () => {
          delete pins[slotCtx.slot.pinKey];
          if (slotCtx.slot.pinKey.startsWith('w0-')) delete pins[slotCtx.slot.pinKey.slice(3)];
          lsSet('schedule_temario_v1', pins); updateProgressUI();
          openStudyBlock(+slotCtx.slot.slotKey.split('-')[0], +slotCtx.slot.slotKey.split('-')[1], slotCtx.timeLabel, slotCtx.dayName, '');
        };
        document.getElementById('blkPick').onclick = () => { pickerOpen = !pickerOpen; renderStudio(); };
        if (pickerOpen) {
          const pkStage = document.getElementById('pkStage'), pkStep = document.getElementById('pkStep');
          const fillSteps = () => {
            const cObj = TEMARIO.find(c => c.id === pkStage.value) || TEMARIO[0];
            pkStep.innerHTML = stageItems(cObj).map(it => '<option value="'+it.step+'" '+(it.step===step?'selected':'')+'>#'+it.step+' · '+escHtml(it.title)+'</option>').join('');
          };
          fillSteps(); pkStage.onchange = fillSteps;
          document.getElementById('pkApply').onclick = () => {
            const ns = +pkStep.value;
            pins[slotCtx.slot.pinKey] = { step: ns }; lsSet('schedule_temario_v1', pins);
            updateProgressUI();
            openStudyBlock(+slotCtx.slot.slotKey.split('-')[0], +slotCtx.slot.slotKey.split('-')[1], slotCtx.timeLabel, slotCtx.dayName, '');
          };
        }
      }

      const sb = document.getElementById('stBody');
      if (tab === 'estudiar') {
        const t0 = Date.now();
        sb.innerHTML = '<div class="box"><p style="color:#e2dff0;margin-bottom:10px;">' + escHtml(g.s) + '</p>' +
          '<div style="background:#1a152b;border:1px solid #3b285c;border-radius:10px;padding:10px 12px;margin-bottom:10px;"><p style="color:#f0abfc;font-size:.76rem;font-weight:800;">💡 Regla clave</p><p style="color:#f5d0fe;margin-top:3px;">' + escHtml(g.r) + '</p></div>' +
          '<p style="font-size:.76rem;color:#c4b5fd;font-weight:800;margin-bottom:6px;">Ejemplos resueltos</p>' +
          g.e.map(ex => '<div style="background:#191429;border:1px solid #2c2246;border-radius:8px;padding:7px 10px;margin-bottom:5px;font-size:.8rem;color:#e2dff0;">• ' + escHtml(ex) + '</div>').join('') +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;"><button type="button" class="btn-sec" id="btnStudyOk">'+(prog.studied?'Teoría leída ✔':'Marcar teoría leída')+'</button><button type="button" class="btn-go" id="btnToPrac" style="margin:0;">Ir a Practicar →</button></div><p id="stSaved" style="color:#86efac;font-size:.76rem;margin-top:6px;"></p></div>';
        document.getElementById('btnStudyOk').onclick = () => {
          logAdd({ tema: key, step: 'estudio', kind: 'teoria', secs: Math.max(15, Math.round((Date.now() - t0)/1000)) });
          prog.studied = true; saveProg();
          document.getElementById('btnStudyOk').textContent = 'Teoría leída ✔';
          document.getElementById('stSaved').textContent = '✔ Teoría registrada en tu tiempo de estudio.';
        };
        document.getElementById('btnToPrac').onclick = () => { tab = 'practicar'; renderStudio(); };
      } else if (tab === 'practicar') {
        const qs = buildTopicQuiz(step, 6); let i = 0, hits = 0, fails = [], t0 = Date.now(), locked = false;
        const drawP = () => {
          locked = false;
          if (i >= qs.length) {
            const acc = Math.round(hits / qs.length * 100);
            logAdd({ tema: key, step: 'practica', kind: 'intento', pass: true, secs: Math.max(1, Math.round((Date.now()-t0)/1000)), acc });
            prog.practiced = true;
            fails.forEach(f => { if (!prog.errs.some(e => e.q === f.q)) prog.errs.push(f); }); prog.errs = prog.errs.slice(-12); saveProg();
            sb.innerHTML = '<div class="box" style="text-align:center;"><div style="font-size:2rem;">🧭</div><p style="font-weight:800;color:#f5d0fe;margin-top:6px;">'+hits+' de '+qs.length+' correctas</p><p style="font-size:.78rem;color:#a19bb5;margin-top:4px;">'+(fails.length?'Los errores se guardaron para Repasar.':'Sin errores. Pasa a los Minijuegos.')+'</p><button type="button" class="btn-go" id="pGames">Ir a Minijuegos →</button></div>';
            document.getElementById('pGames').onclick = () => { tab = 'minijuegos'; renderStudio(); };
            return;
          }
          const q = qs[i];
          sb.innerHTML = '<div class="box" style="text-align:center;"><div style="display:flex;justify-content:space-between;color:#f0abfc;font-size:.78rem;font-weight:800;"><span>Práctica Guiada · '+(i+1)+'/'+qs.length+'</span><span>Aciertos: '+hits+'</span></div><div style="font-size:1.15rem;font-weight:800;color:#fff;margin:14px 0;">'+escHtml(q.q)+'</div><div class="opt-grid">'+q.opts.map(o => '<button type="button" class="opt-btn" data-o="'+escHtml(o)+'">'+escHtml(o)+'</button>').join('')+'</div><div id="pFb"></div></div>';
          sb.querySelectorAll('.opt-btn').forEach(btn => btn.onclick = () => {
            if (locked) return; locked = true;
            const val = btn.dataset.o, ok = val.toLowerCase() === q.ans.toLowerCase();
            if (ok) hits++; else fails.push({ q: q.q, opts: q.opts, ans: q.ans, hint: q.hint, inputType: q.inputType });
            document.getElementById('pFb').innerHTML = '<p style="margin-top:10px;font-weight:800;color:'+(ok?'#86efac':'#fda4af')+';">'+(ok?'✔ Correcto':'✘ Era ' + escHtml(q.ans))+'</p><p style="font-size:.76rem;color:#a19bb5;margin-top:3px;">💡 '+escHtml(q.hint)+'</p><button type="button" class="btn-go" id="pNext">Siguiente →</button>';
            document.getElementById('pNext').onclick = () => { i++; drawP(); };
          });
        };
        drawP();
      } else if (tab === 'minijuegos') {
        const showMenu = () => {
          clearInterval(gameTimer);
          sb.innerHTML = '<div class="topic-grid"><button type="button" class="topic-card" id="mg1"><div style="font-size:.74rem;color:#c4b5fd;">40s · 6 aciertos '+(prog.g1?'✔':'')+'</div><div style="margin-top:4px;">⚡ Minijuego 1 · Elección Rápida</div><span class="sub">4 opciones contrarreloj (-3s por fallo).</span></button><button type="button" class="topic-card" id="mg2"><div style="font-size:.74rem;color:#c4b5fd;">45s · Meta 5 '+(prog.g2?'✔':'')+'</div><div style="margin-top:4px;">🔥 Minijuego 2 · Reto Veloz</div><span class="sub">Teclado exacto o racha de 5 seguidas.</span></button></div>';
          document.getElementById('mg1').onclick = () => runG('g1');
          document.getElementById('mg2').onclick = () => runG('g2');
        };
        const runG = mode => {
          clearInterval(gameTimer);
          let hits = 0, streak = 0, time = mode === 'g1' ? 40 : 45, q = genTopicQ(step), t0 = Date.now(), fb = '';
          const drawG = () => {
            const stat = mode === 'g1' ? '⏱️ ' + time + 's · ⭐ ' + hits + '/6' : (q.inputType === 'number' ? '⏱️ ' + time + 's · ⭐ ' + hits + '/5' : '⏱️ ' + time + 's · 🔥 Racha ' + streak + '/5');
            const inp = (mode === 'g2' && q.inputType === 'number')
              ? '<input id="gIn" class="ans-input" type="text" inputmode="numeric"><br><button type="button" class="btn-go" id="gOk">Responder</button>'
              : '<div class="opt-grid">' + q.opts.map(o => '<button type="button" class="opt-btn" data-o="'+escHtml(o)+'">'+escHtml(o)+'</button>').join('') + '</div>';
            sb.innerHTML = '<div class="box" style="text-align:center;"><div style="display:flex;justify-content:space-between;color:#f0abfc;font-size:.8rem;font-weight:800;"><button type="button" id="gBk" style="background:none;border:none;color:#c4b5fd;font-weight:800;cursor:pointer;">← Juegos</button><span id="gClk">'+stat+'</span></div><div style="font-size:1.15rem;font-weight:900;color:#fff;margin:14px 0;">'+escHtml(q.q)+'</div>'+inp+(fb?'<p style="color:#fda4af;font-size:.76rem;margin-top:8px;">✘ '+escHtml(fb)+'</p>':'')+'</div>';
            document.getElementById('gBk').onclick = showMenu;
            const check = val => {
              const ok = String(val).trim().toLowerCase() === q.ans.toLowerCase();
              if (ok) {
                hits++; streak++; fb = '';
                const won = mode === 'g1' ? hits >= 6 : (q.inputType === 'number' ? hits >= 5 : streak >= 5);
                if (won) {
                  clearInterval(gameTimer);
                  prog[mode] = true; saveProg();
                  logAdd({ tema: key, step: mode === 'g1' ? 'juego1' : 'juego2', kind: 'intento', pass: true, secs: Math.max(1, Math.round((Date.now()-t0)/1000)), acc: 100 });
                  sb.innerHTML = '<div class="box" style="text-align:center;"><div style="font-size:2rem;">🏆</div><p style="color:#86efac;font-weight:800;">✔ ¡Superaste el Minijuego!</p><button type="button" class="btn-go" id="gTst">Ir al Test del Tema →</button></div>';
                  document.getElementById('gTst').onclick = () => { tab = 'repasar'; renderStudio(); };
                  return;
                }
              } else {
                streak = 0; if (mode === 'g1') time = Math.max(1, time - 3);
                fb = 'Era ' + q.ans;
                if (!prog.errs.some(e => e.q === q.q)) prog.errs.push({ q: q.q, opts: q.opts, ans: q.ans, hint: q.hint, inputType: q.inputType });
                prog.errs = prog.errs.slice(-12); saveProg();
              }
              q = genTopicQ(step); drawG();
            };
            if (mode === 'g2' && q.inputType === 'number') {
              const gi = document.getElementById('gIn');
              document.getElementById('gOk').onclick = () => gi.value.trim() && check(gi.value);
              gi.onkeydown = e => { if (e.key === 'Enter' && gi.value.trim()) check(gi.value); };
              gi.focus();
            } else {
              sb.querySelectorAll('.opt-btn').forEach(btn => btn.onclick = () => check(btn.dataset.o));
            }
          };
          drawG();
          gameTimer = setInterval(() => {
            time--;
            const el = document.getElementById('gClk');
            if (el) el.textContent = mode === 'g1' ? '⏱️ ' + time + 's · ⭐ ' + hits + '/6' : (q.inputType === 'number' ? '⏱️ ' + time + 's · ⭐ ' + hits + '/5' : '⏱️ ' + time + 's · 🔥 Racha ' + streak + '/5');
            if (time <= 0) {
              clearInterval(gameTimer);
              sb.innerHTML = '<div class="box" style="text-align:center;"><p style="color:#fda4af;font-weight:800;">⏰ Tiempo agotado ('+hits+' aciertos)</p><button type="button" class="btn-go" id="gRe">↻ Reintentar</button></div>';
              document.getElementById('gRe').onclick = () => runG(mode);
            }
          }, 1000);
        };
        showMenu();
      } else {
        const showHub = () => {
          sb.innerHTML = '<div class="topic-grid">' +
            '<button type="button" class="topic-card" id="rpErr" '+(prog.errs.length?'':'disabled style="opacity:.45;cursor:not-allowed;"')+'><div style="font-size:.74rem;color:#c4b5fd;">'+prog.errs.length+' pendiente(s)</div><div style="margin-top:4px;">🔍 Repasar errores</div><span class="sub">'+(prog.errs.length?'Corrige solo los ejercicios fallados.':'Sin errores pendientes.')+'</span></button>' +
            '<button type="button" class="topic-card" id="rpTest" style="border-color:#e879f9;"><div style="font-size:.74rem;color:#f0abfc;">6 preguntas · Apruebas con 75%+</div><div style="margin-top:4px;">🏆 Test del Tema</div><span class="sub">Marca el Paso #'+step+' en el Temario y agenda repaso.</span></button>' +
            '</div>';
          if (prog.errs.length) document.getElementById('rpErr').onclick = () => runRep('errors');
          document.getElementById('rpTest').onclick = () => runRep('test');
        };
        const runRep = mode => {
          const qs = mode === 'errors' ? prog.errs.slice(0, 8) : buildTopicQuiz(step, 6);
          let i = 0, hits = 0, fails = [], t0 = Date.now(), locked = false;
          const drawR = () => {
            locked = false;
            if (i >= qs.length) {
              const secs = Math.max(1, Math.round((Date.now()-t0)/1000)), acc = Math.round(hits/qs.length*100), rpm = Math.round(hits/(secs/60)*10)/10;
              if (mode === 'errors') {
                const bad = new Set(fails.map(f => f.q)); prog.errs = prog.errs.filter(e => bad.has(e.q)); saveProg();
                logAdd({ tema: key, step: 'revision', kind: 'intento', pass: true, secs, acc });
                sb.innerHTML = '<div class="box" style="text-align:center;"><div style="font-size:2rem;">🔍</div><p style="font-weight:800;color:#f5d0fe;">Corregiste '+hits+' de '+qs.length+' errores</p><button type="button" class="btn-go" id="rBk">Volver</button></div>';
                document.getElementById('rBk').onclick = showHub;
                return;
              }
              const pass = acc >= 75;
              const stars = acc < 75 ? (acc >= 55 ? 2 : 1) : (acc >= 95 && rpm >= 6 ? 5 : (acc >= 88 && rpm >= 4 ? 4 : 3));
              prog.revIdx = pass ? Math.min((prog.revIdx != null ? prog.revIdx : -1) + 1, 4) : 0;
              prog.nextReview = Date.now() + REVD[prog.revIdx] * 864e5;
              prog.lastStars = Math.max(prog.lastStars || 0, stars);
              if (pass) { prog.passedAt = prog.passedAt || Date.now(); tm[key] = 1; lsSet('temario_v1', tm); }
              fails.forEach(f => { if (!prog.errs.some(e => e.q === f.q)) prog.errs.push(f); });
              prog.errs = prog.errs.slice(-12); saveProg();
              logAdd({ tema: key, step: 'test', kind: 'intento', pass, secs, acc, rpm, stars });
              updateProgressUI();
              sb.innerHTML = '<div class="box" style="text-align:center;"><div style="font-size:2rem;letter-spacing:4px;">'+starsHtml(stars)+'</div><p style="font-weight:800;color:#fff;margin-top:6px;">'+(pass?'✔ ¡Paso #'+step+' aprobado y marcado en el Temario!':'Casi. Repasa tus errores e inténtalo de nuevo.')+'</p><p style="font-size:.78rem;color:#c4b5fd;margin-top:4px;">Precisión: '+acc+'% · Velocidad: '+rpm+' r/m · Próximo repaso: '+new Date(prog.nextReview).toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit'})+'</p><button type="button" class="btn-go" id="rBk">Volver</button></div>';
              document.getElementById('rBk').onclick = showHub;
              return;
            }
            const q = qs[i];
            sb.innerHTML = '<div class="box" style="text-align:center;"><div style="display:flex;justify-content:space-between;color:#f0abfc;font-size:.78rem;font-weight:800;"><span>'+(mode==='errors'?'Repaso de errores':'Test del Tema')+' · '+(i+1)+'/'+qs.length+'</span><span>Aciertos: '+hits+'</span></div><div style="font-size:1.15rem;font-weight:800;color:#fff;margin:14px 0;">'+escHtml(q.q)+'</div><div class="opt-grid">'+q.opts.map(o => '<button type="button" class="opt-btn" data-o="'+escHtml(o)+'">'+escHtml(o)+'</button>').join('')+'</div><div id="rFb"></div></div>';
            sb.querySelectorAll('.opt-btn').forEach(btn => btn.onclick = () => {
              if (locked) return;
              const val = btn.dataset.o, ok = val.toLowerCase() === q.ans.toLowerCase();
              if (ok) hits++; else fails.push({ q: q.q, opts: q.opts, ans: q.ans, hint: q.hint, inputType: q.inputType });
              if (mode === 'errors') {
                locked = true;
                document.getElementById('rFb').innerHTML = '<p style="margin-top:10px;font-weight:800;color:'+(ok?'#86efac':'#fda4af')+';">'+(ok?'✔ Corregido':'✘ Era '+escHtml(q.ans))+'</p><button type="button" class="btn-go" id="rNx">Siguiente →</button>';
                document.getElementById('rNx').onclick = () => { i++; drawR(); };
              } else { i++; drawR(); }
            });
          };
          drawR();
        };
        showHub();
      }
    };
    renderStudio();
    document.getElementById('studyModal').classList.add('open');
  }

  function closeModal() { clearInterval(gameTimer); clearInterval(blockTimer); blockRunning = false; document.getElementById('studyModal').classList.remove('open'); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  function openWeeklyTestIntro() {
    const last = satScores.length ? 'Última nota registrada: <strong>' + satScores[satScores.length - 1].score + ' / 20</strong>' : 'Aún no has rendido tu primer test semanal.';
    document.getElementById('mTitle').textContent = 'Sábado · Test Semanal';
    document.getElementById('mBody').innerHTML = '<div class="box" style="text-align:center;"><p style="color:#f0abfc;font-weight:800;font-size:1rem;margin-bottom:6px;">🏆 Evaluación Semanal Oficial (Nota /20)</p><p style="color:#d8b4fe;margin-bottom:10px;"><strong>20 preguntas = 20 puntos</strong> · Tiempo límite: <strong>15 minutos</strong><br>• 8 pts Velocidad (Sumas + Tabla 2)<br>• 6 pts Matemática (Signos, Fracciones, Despejar X)<br>• 6 pts Comunicación y Lógica</p><p style="font-size:.8rem;color:#a19bb5;margin-bottom:10px;">' + last + '</p><button type="button" class="btn-go" onclick="startWeeklyTest()">🚀 Iniciar Test Semanal (/20)</button></div>';
  }

  function buildWeeklyQuestions() {
    const qs = [];
    for (let i = 0; i < 4; i++) { const a = Math.floor(Math.random()*16)+5, b = Math.floor(Math.random()*14)+4, ans = a + b; qs.push({ cat:'Sumas', q:a+' + '+b+' = ?', opts:shuf([ans, ans+2, ans-1, ans+10]), ans }); }
    for (let i = 0; i < 4; i++) { const n = Math.floor(Math.random()*9)+2, ans = 2 * n; qs.push({ cat:'Tabla 2', q:'2 × '+n+' = ?', opts:shuf([ans, ans+2, ans-2, ans+4]), ans }); }
    qs.push(
      { cat:'Signos', q:'-8 + 5 = ?', opts:shuf(['-3','3','-13','13']), ans:'-3' },
      { cat:'Signos', q:'-6 - 4 = ?', opts:shuf(['-10','10','-2','2']), ans:'-10' },
      { cat:'Fracciones', q:'2/5 + 1/5 = ?', opts:shuf(['3/5','3/10','2/5','1/5']), ans:'3/5' },
      { cat:'Fracciones', q:'5/8 - 2/8 = ?', opts:shuf(['3/8','7/8','3/0','2/8']), ans:'3/8' },
      { cat:'Ecuaciones', q:'Si x + 6 = 14, ¿cuánto vale x?', opts:shuf(['8','20','7','9']), ans:'8' },
      { cat:'Ecuaciones', q:'Si 3x = 18, ¿cuánto vale x?', opts:shuf(['6','15','21','5']), ans:'6' },
      { cat:'Comunicación', q:'¿Cuál es el VERBO en: "Carlos programa rápido"?', opts:shuf(['programa','Carlos','rápido','ninguno']), ans:'programa' },
      { cat:'Comunicación', q:'¿Cuál es el SUSTANTIVO en: "El sol calienta Pisco"?', opts:shuf(['sol','calienta','el','muy']), ans:'sol' },
      { cat:'Comunicación', q:'¿Cuál es el ADJETIVO en: "Laptop rápida"?', opts:shuf(['rápida','laptop','es','hoy']), ans:'rápida' },
      { cat:'Comunicación', q:'¿Quién es el SUJETO en: "Los alumnos estudian"?', opts:shuf(['Los alumnos','estudian','alumnos','los']), ans:'Los alumnos' },
      { cat:'Lógica/Inglés', q:'En inglés tech, ¿qué significa "Loop"?', opts:shuf(['Bucle','Salida','Error','Pantalla']), ans:'Bucle' },
      { cat:'Lógica/Inglés', q:'Serie lógica: 2, 4, 8, 16, ...', opts:shuf(['32','20','24','18']), ans:'32' }
    );
    return qs;
  }

  function startWeeklyTest() {
    clearInterval(gameTimer);
    const qs = buildWeeklyQuestions();
    let idx = 0, score = 0, time = 900, fails = [];
    const renderQ = () => {
      const m = String(Math.floor(time/60)).padStart(2,'0'), s = String(time%60).padStart(2,'0'), cur = qs[idx];
      document.getElementById('mBody').innerHTML = '<div class="box" style="text-align:center;"><div style="display:flex;justify-content:space-between;color:#f0abfc;font-weight:800;font-size:.82rem;"><span>Pregunta '+(idx+1)+' / 20 · ['+cur.cat+']</span><span id="wtTime">⏱️ '+m+':'+s+'</span></div><div style="font-size:1.35rem;font-weight:900;margin:16px 0;color:#fff;">'+cur.q+'</div><div class="opt-grid">'+cur.opts.map(o=>'<button type="button" class="opt-btn" data-ans="'+escHtml(o)+'">'+escHtml(o)+'</button>').join('')+'</div></div>';
      document.querySelectorAll('#mBody .opt-btn').forEach(btn => btn.onclick = () => {
        const val = btn.dataset.ans;
        if (String(val) === String(cur.ans)) score++; else fails.push({ cat: cur.cat, q: cur.q, yours: val, right: cur.ans });
        idx++;
        if (idx < qs.length) renderQ(); else finishWeeklyTest(score, fails);
      });
    };
    renderQ();
    gameTimer = setInterval(() => {
      time--;
      const el = document.getElementById('wtTime');
      if (el) el.textContent = '⏱️ ' + String(Math.floor(time/60)).padStart(2,'0') + ':' + String(time%60).padStart(2,'0');
      if (time <= 0) { clearInterval(gameTimer); finishWeeklyTest(score, fails); }
    }, 1000);
  }

  function finishWeeklyTest(score, fails) {
    clearInterval(gameTimer);
    const dateStr = new Date().toLocaleDateString('es-PE', { day:'2-digit', month:'2-digit' });
    satScores.push({ date: dateStr, score, fails: fails.map(f => f.cat) });
    lsSet('sat_scores_v1', satScores);
    const approved = score >= 14;
    const failHtml = fails.length ? fails.map(f => '<div class="fail-row"><strong>['+f.cat+']</strong> '+f.q+' · Pusiste: <span style="color:#fca5a5;">'+f.yours+'</span> → Correcto: <strong style="color:#86efac;">'+f.right+'</strong></div>').join('') : '<p style="color:#86efac;margin-top:8px;">¡Puntaje perfecto! Cero errores.</p>';
    document.getElementById('mBody').innerHTML = '<div class="diploma"><div style="font-size:2.2rem;">'+(approved ? '🏆🎓' : '📊💪')+'</div><h3 style="color:#f5d0fe;margin:4px 0;">NOTA FINAL: '+score+' / 20</h3><p style="color:#d8b4fe;font-size:.85rem;">'+(approved ? '¡Aprobado! Tu base semanal está sólida.' : 'Debes reforzar los temas marcados abajo antes de avanzar.')+'</p><div style="max-height:190px;overflow-y:auto;margin-top:10px;">'+failHtml+'</div><button type="button" class="btn-go" onclick="openWeeklyProgress()">Ver Historial en "Ver Progreso" →</button></div>';
  }

  function openWeeklyProgress() {
    document.getElementById('mTitle').textContent = 'Sábado · Ver Progreso e Historial (/20)';
    if (!satScores.length) {
      document.getElementById('mBody').innerHTML = '<div class="box" style="text-align:center;"><p style="color:#d8b4fe;margin-bottom:10px;">Aún no tienes notas registradas. Rinde primero el <strong>Test Semanal</strong> de las 8:30 AM.</p><button type="button" class="btn-go" onclick="openWeeklyTestIntro()">Ir al Test Semanal →</button></div>';
      return;
    }
    const avg = (satScores.reduce((a,b)=>a+b.score,0) / satScores.length).toFixed(1);
    const rows = satScores.slice().reverse().map(r => {
      const weak = r.fails.length ? [...new Set(r.fails)].join(', ') : 'Ninguno (Perfecto)';
      return '<div class="hist-row"><div><strong>Sábado ('+r.date+')</strong><span class="sub">Reforzar: '+weak+'</span></div><div style="font-size:1.1rem;font-weight:900;color:'+(r.score>=14?'#86efac':'#fda4af')+';">'+r.score+' / 20</div></div>';
    }).join('');
    document.getElementById('mBody').innerHTML = '<div class="box"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><span style="color:#f0abfc;font-weight:800;">📈 Promedio General: '+avg+' / 20</span><span style="font-size:.78rem;color:#a19bb5;">Tests rendidos: '+satScores.length+'</span></div>'+rows+'</div>';
  }

  function dueTopicList() {
    const now = Date.now(), out = [];
    Object.keys(topicStudy).forEach(k => {
      const p = topicStudy[k];
      if (p && p.passedAt && p.nextReview && p.nextReview <= now) {
        const s = STEP_MAP[Number(k.replace('step_', ''))];
        if (s) out.push(s);
      }
    });
    return out.sort((a, b) => a.step - b.step);
  }

  function updRep() {
    const n = dueTopicList().length, b = document.getElementById('btnRep');
    if (b) { b.style.display = n ? '' : 'none'; b.textContent = '🔁 Repaso de hoy (' + n + ')'; }
  }

  function openRepaso() {
    clearInterval(gameTimer);
    document.getElementById('mTitle').textContent = '🔁 Repaso de hoy';
    const due = dueTopicList(), b = document.getElementById('mBody');
    b.innerHTML = due.length
      ? '<p style="color:#a19bb5;font-size:.8rem;margin-bottom:8px;">Temas listos para repasar hoy según tu curva espaciada.</p><div class="topic-grid">' + due.map(s => '<button type="button" class="topic-card" data-step="'+s.step+'"><div style="font-size:.74rem;color:#c4b5fd;">'+s.emoji+' #'+s.step+' · '+escHtml(s.stageName)+'</div><div style="margin-top:4px;">'+escHtml(s.title)+'</div></button>').join('') + '</div>'
      : '<div class="box" style="text-align:center;"><p style="color:#86efac;font-weight:800;">✔ No tienes repasos pendientes hoy</p></div>';
    b.querySelectorAll('.topic-card').forEach(btn => btn.onclick = () => openTopicStudio(+btn.dataset.step, 'repasar'));
    document.getElementById('studyModal').classList.add('open');
  }

  function openStats() {
    clearInterval(gameTimer);
    document.getElementById('mTitle').textContent = '📊 Estadísticas';
    const sum = f => LOG.filter(f).reduce((s, e) => s + (e.secs || 0), 0);
    const okS = sum(e => e.kind === 'intento' && e.pass), failS = sum(e => e.kind === 'intento' && !e.pass), learnS = sum(e => e.kind === 'teoria'), tot = okS + failS + learnS;
    const fmt = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + 'h ' + String(m).padStart(2, '0') + 'm' : m + 'm ' + String(s % 60).padStart(2, '0') + 's'; };
    const R = 50, C = 2 * Math.PI * R; let off = 0;
    const seg = (v, col) => { const l = tot ? v / tot * C : 0, s = '<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+col+'" stroke-width="18" stroke-dasharray="'+l+' '+(C - l)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 70 70)"/>'; off += l; return s; };
    const tk = dkey(Date.now()), todayS = sum(e => dkey(e.ts) === tk), goal = 7 * 3600;
    const days = new Set(LOG.map(e => dkey(e.ts))); let streak = 0, dd = days.has(tk) ? 0 : 1;
    while (days.has(dkey(Date.now() - dd * 864e5))) { streak++; dd++; }
    const approvedTopics = Object.values(topicStudy).filter(p => p && p.passedAt);
    const hoyAp = approvedTopics.filter(p => dkey(p.passedAt) === tk).length;
    const sec = (t, inner) => '<div class="box" style="margin-bottom:12px;"><p style="color:#f0abfc;font-weight:800;margin-bottom:8px;">'+t+'</p>'+inner+'</div>';
    const dot = (col, t, v) => '<div style="margin-bottom:6px;"><span style="color:'+col+';">●</span> <strong>'+v+'</strong> <span style="color:#a19bb5;font-size:.78rem;">'+t+'</span></div>';
    const sat = satScores.length ? satScores.slice(-5).reverse().map(r => '<div class="hist-row"><span>Sábado ('+r.date+')</span><strong style="color:'+(r.score >= 14 ? '#86efac' : '#fda4af')+';">'+r.score+' / 20</strong></div>').join('') : '<p style="color:#a19bb5;font-size:.82rem;">Aún no rindes el test semanal.</p>';
    const b = document.getElementById('mBody');
    b.innerHTML = sec('⏱️ Resumen del tiempo dedicado', '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;"><svg viewBox="0 0 140 140" style="width:130px;"><circle cx="70" cy="70" r="'+R+'" fill="none" stroke="#241c36" stroke-width="18"/>'+seg(okS, '#a855f7')+seg(failS, '#fda4af')+seg(learnS, '#38bdf8')+'<text x="70" y="74" text-anchor="middle" font-size="13" font-weight="800" fill="#f5d0fe">'+fmt(tot)+'</text></svg><div>'+dot('#a855f7', 'intentos aprobados', fmt(okS))+dot('#fda4af', 'intentos fallidos', fmt(failS))+dot('#38bdf8', 'tiempo de aprendizaje', fmt(learnS))+'</div></div>')
      + sec('🎯 Hoy', '<div style="display:flex;justify-content:space-between;font-size:.82rem;color:#c4b5fd;margin-bottom:4px;"><span>'+fmt(todayS)+' de 7h (meta del plan)</span><span>'+Math.min(100, Math.round(todayS / goal * 100))+'%</span></div><div class="prog-track" style="height:8px;"><div class="prog-fill" style="width:'+Math.min(100, todayS / goal * 100)+'%"></div></div><p style="margin-top:8px;font-size:.82rem;color:#e2dff0;">🔥 Racha: <strong>'+streak+'</strong> día(s) seguidos · Temas aprobados hoy: <strong>'+hoyAp+'</strong><br>📚 Tests aprobados (Temario): <strong>'+approvedTopics.length+'</strong> · Temario maestro: <strong>'+tmTotalDone()+' / '+tmTotalCount()+'</strong> pasos</p>')
      + sec('🏆 Últimos tests semanales', sat)
      + sec('💾 Copia de seguridad', '<p style="font-size:.78rem;color:#a19bb5;margin-bottom:6px;">Tu avance vive en este navegador. Copia el texto de abajo y guárdalo para no perderlo.</p><button type="button" class="btn-go" id="btnExp" style="margin:0 0 8px;">Exportar</button><textarea id="taExp" style="width:100%;height:70px;background:#120f1d;color:#f5d0fe;border:1px solid #4c1d95;border-radius:8px;padding:6px;font-size:.7rem;" placeholder="Aquí aparece tu copia (Exportar) o pega la tuya (Importar)"></textarea><button type="button" class="btn-go" id="btnImp" style="margin:6px 0 0;">Importar</button><p id="impMsg" style="font-size:.78rem;color:#86efac;margin-top:6px;"></p>');
    const KEYS = ['ruta_v1', 'log_v1', 'study_prog_v2', 'sat_scores_v1', 'temario_v1', 'plan_v1', 'schedule_temario_v1', 'topic_study_v1'], ta = document.getElementById('taExp');
    document.getElementById('btnExp').onclick = () => { const o = {}; KEYS.forEach(k => { try { const v = localStorage.getItem(k); if (v) o[k] = JSON.parse(v); } catch (e) {} }); ta.value = JSON.stringify(o); ta.select(); };
    document.getElementById('btnImp').onclick = () => { const msg = document.getElementById('impMsg'); try { const o = JSON.parse(ta.value); KEYS.forEach(k => { if (o[k] !== undefined) lsSet(k, o[k]); }); msg.style.color = '#86efac'; msg.textContent = 'Listo. Recarga la página para ver tus datos.'; } catch (e) { msg.style.color = '#fda4af'; msg.textContent = 'Ese texto no es una copia válida.'; } };
    document.getElementById('studyModal').classList.add('open');
  }

  const PLAN = [
    { m:'Diciembre 2026', t:'Fase 1 · Bases y cálculo mental', h:'2,5 – 3 h por día', items:['Tablas del 2 al 10 sin dudar','División mental (la tabla al revés)','Suma y resta mental','Multiplicación mental: doble, mitad, ×10, ×5, ×11','Test semanal cada sábado (meta: 16/20)'] },
    { m:'Enero 2027', t:'Fase 1 · Aritmética base', h:'3 h por día', items:['Fracciones y decimales','Porcentajes','Potencias y raíces','MCD, MCM y divisibilidad','Lenguaje: sustantivo, verbo, adjetivo, sujeto y predicado','Simulacro diagnóstico de fin de mes'] },
    { m:'Febrero 2027', t:'Fase 2 · Álgebra', h:'4 h por día', items:['Ley de signos y operaciones con enteros','Leyes de exponentes','Ecuaciones de primer grado','Polinomios y productos notables','Factorización','Razonamiento: series y ordenamientos'] },
    { m:'Marzo 2027', t:'Fase 2 · Geometría y razonamiento', h:'4 h por día', items:['Ángulos y rectas','Triángulos y cuadriláteros','Perímetros y áreas','La circunferencia','Razonamiento Verbal: sinónimos, antónimos, analogías','Simulacro de Matemática'] },
    { m:'Abril 2027', t:'Fase 3 · Álgebra II, Trigonometría y Física', h:'5 h por día', items:['Ecuaciones de 2.º grado e inecuaciones','Funciones y sistemas de ecuaciones','Trigonometría: razones y ángulos notables','Física: magnitudes y vectores','Física: MRU'] },
    { m:'Mayo 2027', t:'Fase 3 · Física, Química y Geometría II', h:'5 h por día', items:['Física: MRUV y caída libre','Física: leyes de Newton','Física: trabajo y energía','Química: materia y átomo','Química: tabla periódica y enlaces','Geometría: semejanza'] },
    { m:'Junio 2027', t:'Fase 4 · Química, Física y cultura general', h:'6 h por día', items:['Química: nomenclatura y reacciones','Química: estequiometría y soluciones','Física: calor y electricidad','Matemática: logaritmos y combinatoria','Cultura general: Historia, Geografía y Literatura','Simulacro completo UNI (las 3 pruebas)'] },
    { m:'Julio 2027', t:'Fase 4 · Repaso e inscripción', h:'6 h por día', items:['Repaso de Matemática con problemas tipo UNI','Repaso de Física y Química','Aptitud académica: razonamiento verbal y matemático','1 simulacro completo por semana','Corregir y reforzar los errores de cada simulacro','Inscribirte antes del cierre (el año pasado fue el 31 de julio)'] },
    { m:'Agosto 2027', t:'Fase 5 · Examen de admisión', h:'4 h por día', items:['Simulacros finales (las 3 pruebas)','Repasar solo tus errores frecuentes','Bajar el ritmo y dormir bien los últimos 3 días','Confirmar sede, horario y documentos','Rendir el examen de admisión UNI'] }
  ];
  let pl = lsGet('plan_v1', {});
  const plCount = i => PLAN[i].items.filter((_, j) => pl[i + '|' + j]).length;

  function openPlan() {
    clearInterval(gameTimer);
    document.getElementById('mTitle').textContent = '🗓️ Plan de 9 meses · UNI';
    const dias = Math.ceil((new Date(2027, 7, 10) - new Date()) / 864e5);
    let tot = 0, done = 0;
    const cards = PLAN.map((p, i) => {
      const len = p.items.length, d = plCount(i); tot += len; done += d;
      return '<button type="button" class="topic-card" data-i="'+i+'">'+(i + 1)+'. '+p.m+'<span class="sub">'+p.t+'</span><span class="sub">'+d+' / '+len+' metas · '+p.h+'</span><div class="prog-track" style="height:7px;margin-top:8px;"><div class="prog-fill" style="width:'+Math.round(d / len * 100)+'%"></div></div></button>';
    }).join('');
    const b = document.getElementById('mBody');
    b.innerHTML = '<div class="box" style="margin-bottom:12px;"><p style="color:#f0abfc;font-weight:800;">⏳ Faltan unos '+dias+' días para mediados de agosto de 2027</p><p style="color:#a19bb5;font-size:.8rem;margin-top:4px;">Fecha estimada: la UNI rindió el examen del segundo ciclo el 10, 12 y 14 de agosto de 2026.</p><p style="color:#f5d0fe;margin-top:6px;">Avance del plan: '+done+' / '+tot+' metas</p></div><div class="topic-grid">'+cards+'</div>';
    b.querySelectorAll('.topic-card').forEach(el => el.addEventListener('click', () => openPlanMes(+el.dataset.i)));
    document.getElementById('studyModal').classList.add('open');
  }

  function openPlanMes(i) {
    const p = PLAN[i];
    document.getElementById('mTitle').textContent = p.m;
    const b = document.getElementById('mBody');
    const rows = p.items.map((t, j) => { const on = !!pl[i + '|' + j]; return '<label style="display:flex;gap:10px;align-items:center;padding:7px 4px;border-bottom:1px solid #2e2447;cursor:pointer;'+(on ? 'opacity:.55;text-decoration:line-through;' : '')+'"><input type="checkbox" disabled data-j="'+j+'" '+(on ? 'checked' : '')+' style="width:18px;height:18px;accent-color:#e879f9;"><span>'+t+'</span></label>'; }).join('');
    b.innerHTML = '<button type="button" class="btn-go" id="plBack" style="margin:0 0 10px;">← Plan</button><p style="color:#f0abfc;font-weight:800;">'+p.t+'</p><p style="color:#a19bb5;font-size:.8rem;margin:2px 0 8px;">Ritmo sugerido: '+p.h+'</p><div class="box">'+rows+'</div>';
    document.getElementById('plBack').addEventListener('click', openPlan);
    b.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
      const key = i + '|' + cb.dataset.j;
      if (cb.checked) pl[key] = 1; else delete pl[key];
      lsSet('plan_v1', pl); openPlanMes(i);
    }));
  }

  function openTemario() {
    clearInterval(gameTimer);
    document.getElementById('mTitle').textContent = '📚 Temario Maestro · 350 Pasos UNI';
    const b = document.getElementById('mBody');
    b.innerHTML = '<div id="tmProgBox" class="box" style="margin-bottom:10px;"></div>'
      + '<input id="tmSearch" type="search" placeholder="Buscar entre los 350 temas (ej. Tabla del 9, MRU, 150, Factorización)..." style="width:100%;margin-bottom:10px;background:#120f1d;border:1px solid #3b285c;border-radius:10px;padding:8px 12px;color:#f4f3f8;font-size:.82rem;">'
      + '<div id="tmContent"></div>';
    const searchEl = document.getElementById('tmSearch');
    const renderProg = () => {
      const tot = tmTotalCount(), done = tmTotalDone(), pct = tot ? Math.round(done / tot * 100) : 0;
      document.getElementById('tmProgBox').innerHTML = '<div style="display:flex;justify-content:space-between;font-weight:800;color:#f0abfc;margin-bottom:6px;"><span>Avance total: '+done+' / '+tot+' pasos</span><span>'+pct+'%</span></div><div class="prog-track" style="height:9px;"><div class="prog-fill" style="width:'+pct+'%"></div></div>';
    };
    const renderList = () => {
      renderProg();
      const q = searchEl.value.trim().toLowerCase();
      const box = document.getElementById('tmContent');
      if (q) {
        const hits = [];
        TEMARIO.forEach(cObj => cObj.sections.forEach(sec => sec.items.forEach(it => {
          const hay = (it.step + ' ' + it.title + ' ' + cObj.name + ' ' + (sec.heading || '')).toLowerCase();
          if (hay.indexOf(q) !== -1) hits.push({ cObj, sec, it });
        })));
        if (!hits.length) {
          box.innerHTML = '<div class="box" style="text-align:center;color:#a19bb5;">No se encontró ningún tema con ese texto o número.</div>';
          return;
        }
        box.innerHTML = '<div class="box"><p style="font-size:.76rem;color:#c4b5fd;margin-bottom:6px;font-weight:700;">'+hits.length+' resultado(s)</p>' + hits.map(({ cObj, sec, it }) => {
          const key = 'step_' + it.step, on = !!tm[key];
          return '<div style="display:flex;gap:8px;align-items:center;padding:6px 4px;border-bottom:1px solid #2e2447;"><input type="checkbox" disabled data-key="'+key+'" '+(on ? 'checked' : '')+' style="width:16px;height:16px;accent-color:#e879f9;"><button type="button" data-open="'+it.step+'" style="flex:1;display:flex;justify-content:space-between;align-items:center;background:none;border:none;color:inherit;text-align:left;cursor:pointer;padding:2px 4px;"><div style="'+(on?'opacity:.6;text-decoration:line-through;':'')+'"><span style="font-family:ui-monospace,monospace;font-size:.76rem;color:#c4b5fd;margin-right:6px;">#'+it.step+'</span><span>'+escHtml(it.title)+'</span><div style="font-size:.7rem;color:#a19bb5;">'+cObj.emoji+' '+cObj.stageLabel+' · '+escHtml(cObj.name)+'</div></div><span style="color:#e879f9;font-size:.74rem;font-weight:800;white-space:nowrap;">Estudiar →</span></button></div>';
        }).join('') + '</div>';
        box.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
          const key = cb.dataset.key; if (cb.checked) tm[key] = 1; else delete tm[key];
          lsSet('temario_v1', tm); updateProgressUI(); renderList();
        }));
        box.querySelectorAll('[data-open]').forEach(btn => btn.onclick = () => openTopicStudio(+btn.dataset.open, 'estudiar'));
      } else {
        box.innerHTML = '<div class="topic-grid">' + TEMARIO.map((cObj, idx) => {
          const items = stageItems(cObj), d = tmStageDone(cObj), cp = items.length ? Math.round(d / items.length * 100) : 0;
          return '<button type="button" class="topic-card" data-idx="'+idx+'"><div style="display:flex;justify-content:space-between;font-size:.72rem;color:#c4b5fd;"><span>'+cObj.stageLabel+'</span><span>'+cObj.range+'</span></div><div style="margin-top:2px;">'+cObj.emoji+' '+escHtml(cObj.name)+'</div><span class="sub">'+d+' / '+items.length+' pasos ('+cp+'%)</span><div class="prog-track" style="height:7px;margin-top:8px;"><div class="prog-fill" style="width:'+cp+'%"></div></div></button>';
        }).join('') + '</div>';
        box.querySelectorAll('.topic-card').forEach(el => el.addEventListener('click', () => openTemaCurso(+el.dataset.idx)));
      }
    };
    searchEl.addEventListener('input', renderList);
    renderList();
    document.getElementById('studyModal').classList.add('open');
  }

  function openTemaCurso(idx) {
    const cObj = TEMARIO[idx], items = stageItems(cObj), d = tmStageDone(cObj), cp = items.length ? Math.round(d / items.length * 100) : 0;
    document.getElementById('mTitle').textContent = cObj.emoji + ' ' + cObj.stageLabel + ': ' + cObj.name;
    const b = document.getElementById('mBody');
    const secHtml = cObj.sections.map(sec => {
      const head = sec.heading ? '<h4 style="color:#e879f9;font-size:.78rem;font-weight:800;border-bottom:1px solid #2e2447;padding-bottom:6px;margin-bottom:6px;">'+escHtml(sec.heading)+'</h4>' : '';
      const rows = sec.items.map(it => {
        const key = 'step_' + it.step, on = !!tm[key];
        return '<div style="display:flex;gap:8px;align-items:center;padding:6px 4px;border-bottom:1px solid #241c38;"><input type="checkbox" disabled data-key="'+key+'" '+(on ? 'checked' : '')+' style="width:16px;height:16px;accent-color:#e879f9;"><button type="button" data-open="'+it.step+'" style="flex:1;display:flex;justify-content:space-between;align-items:center;background:none;border:none;color:inherit;text-align:left;cursor:pointer;padding:2px 4px;"><span style="'+(on?'opacity:.6;text-decoration:line-through;':'')+'"><span style="font-family:ui-monospace,monospace;font-size:.76rem;color:#c4b5fd;margin-right:6px;">#'+it.step+'</span>'+escHtml(it.title)+'</span><span style="color:#e879f9;font-size:.74rem;font-weight:800;white-space:nowrap;">Abrir →</span></button></div>';
      }).join('');
      return '<div class="box" style="margin-bottom:10px;">' + head + rows + '</div>';
    }).join('');
    b.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><button type="button" class="btn-go" id="tmBack" style="margin:0;">← Temario (13 Etapas)</button><span style="font-family:ui-monospace,monospace;font-size:.78rem;color:#c4b5fd;">'+cObj.range+'</span></div>'
      + '<div class="box" style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-weight:800;color:#f0abfc;margin-bottom:6px;"><span>'+d+' / '+items.length+' pasos aprendidos</span><span>'+cp+'%</span></div><div class="prog-track" style="height:8px;"><div class="prog-fill" style="width:'+cp+'%"></div></div></div>'
      + secHtml;
    document.getElementById('tmBack').addEventListener('click', openTemario);
    b.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
      const key = cb.dataset.key; if (cb.checked) tm[key] = 1; else delete tm[key];
      lsSet('temario_v1', tm); updateProgressUI(); openTemaCurso(idx);
    }));
    b.querySelectorAll('[data-open]').forEach(btn => btn.onclick = () => openTopicStudio(+btn.dataset.open, 'estudiar'));
  }

  function updateLiveSchedule() {
    const now = new Date(), hours = now.getHours(), minutes = now.getMinutes(), seconds = now.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM', h12 = hours % 12 || 12, pad = n => String(n).padStart(2, '0');
    document.getElementById('liveClockTime').textContent = pad(h12) + ':' + pad(minutes) + ':' + pad(seconds) + ' ' + ampm;
    document.getElementById('liveClockDate').textContent = now.toLocaleDateString('es-PE', { weekday:'long', day:'2-digit', month:'2-digit', year:'numeric' });
    const liveWeekIdx = getWeekIndexForDate(now);
    if (liveWeekIdx !== prevAutoWeekIdx) {
      const wasOnLive = selectedWeekIdx === prevAutoWeekIdx;
      prevAutoWeekIdx = liveWeekIdx;
      if (wasOnLive) { selectedWeekIdx = liveWeekIdx; renderSchedule(); return; }
    }
    let jsDay = now.getDay(), currentMins = hours * 60 + minutes;
    if (currentMins < 420) { currentMins += 1440; jsDay = (jsDay + 6) % 7; }
    ['active-day-header','active-day-col','active-row','active-now-cell'].forEach(cl => document.querySelectorAll('.' + cl).forEach(el => el.classList.remove(cl)));
    document.querySelectorAll('.now-badge').forEach(el => el.remove());
    if (selectedWeekIdx !== liveWeekIdx) return;
    const colIndex = jsDay === 0 ? 7 : jsDay;
    const th = document.querySelector('thead th[data-day="' + jsDay + '"]');
    if (th) th.classList.add('active-day-header');
    document.querySelectorAll('tbody tr').forEach(row => {
      const start = parseInt(row.getAttribute('data-start'), 10), end = parseInt(row.getAttribute('data-end'), 10);
      const isCurrentRow = currentMins >= start && currentMins < end;
      if (isCurrentRow) row.classList.add('active-row');
      const cells = row.querySelectorAll('td');
      if (cells[colIndex]) {
        cells[colIndex].classList.add('active-day-col');
        if (isCurrentRow) {
          cells[colIndex].classList.add('active-now-cell');
          const badge = document.createElement('div'); badge.className = 'now-badge'; badge.textContent = 'AHORA';
          cells[colIndex].insertBefore(badge, cells[colIndex].firstChild);
        }
      }
    });
  }

  updateProgressUI();
  updateLiveSchedule();
  setInterval(updateLiveSchedule, 1000);
</script>
</body>
</html>
`;
}






