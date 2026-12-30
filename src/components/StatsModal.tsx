import { loadDelayLogs } from '../utils/delayTracker';
import { getAdaptiveReportState, dismissUnknownGap } from '../utils/adaptiveEngine';
import { CourseDiagnostics } from './CourseDiagnostics';
import { useState } from 'react';
import { TEMARIO_DATA } from '../utils/scheduleData';
import { getTemarioStepByNumber } from '../utils/temarioSchedule';
import { exportBackupJson, importBackupJson } from '../utils/storage';
import type { LogEntry, RutaState, SatScoreRecord, TopicStudyState } from '../utils/types';

interface StatsModalProps {
  log: LogEntry[];
  rutaState: RutaState;
  topicStudyState: TopicStudyState;
  satScores: SatScoreRecord[];
  temarioDone: number;
  temarioTotal: number;
  onReloadData: () => void;
  onDownloadHtml: () => void;
}

export function StatsModal({
  log,
  topicStudyState,
  temarioDone,
  temarioTotal,
  onReloadData,
  onDownloadHtml,
}: StatsModalProps) {
  const [backupText, setBackupText] = useState('');
  const [, setRefreshTick] = useState(0);
  const adaptive = getAdaptiveReportState(temarioDone);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  // Filtrar todos los exámenes reales rendidos en los temas
  const examLogs = log
    .filter((entry) => entry.step === 'test' && typeof entry.acc === 'number')
    .sort((a, b) => b.ts - a.ts);

  const totalExams = examLogs.length;
  const passedExams = examLogs.filter((e) => e.pass).length;

  // Calcular promedio real sobre 20 (escala vigesimal)
  const avgScore20 =
    totalExams > 0
      ? (
          examLogs.reduce((sum, e) => sum + ((e.acc ?? 0) / 100) * 20, 0) / totalExams
        ).toFixed(1)
      : '—';

  const globalPct = temarioTotal > 0 ? Math.round((temarioDone / temarioTotal) * 100) : 0;

  return (
    <div className="space-y-4">
      <CourseDiagnostics topicStudyState={topicStudyState} />
      {/* Registro de puntualidad y retrasos */}
      {(() => {
        const delays = loadDelayLogs();
        const totalLostMins = delays.reduce((acc, d) => acc + (d.lateMins || 0), 0);
        return (
          <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-amber-200">
                ⏰ Registro de Puntualidad y Retrasos ({delays.length})
              </div>
              <div className="rounded-lg border border-amber-500/30 bg-black/30 px-2.5 py-1 text-xs font-bold text-amber-300">
                Tiempo perdido acumulado: {totalLostMins} min
              </div>
            </div>
            {delays.length === 0 ? (
              <p className="mt-2 text-xs text-emerald-300/90">
                ✅ Sin retrasos registrados. ¡Excelente puntualidad!
              </p>
            ) : (
              <div className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
                {delays.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-lg border border-amber-500/25 bg-[#14121e] px-3 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-bold text-white">{d.topicTitle}</span>
                      <span className="font-mono font-bold text-rose-300">
                        +{d.lateMins} min tarde · {d.dateYmd} ({d.timeText})
                      </span>
                    </div>
                    <p className="mt-1 text-[#fcd34d]">Motivo: {d.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* 1. Tarjetas principales con notas reales */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-3.5 text-center">
          <div className="text-xs font-bold text-[#a19bb5]">Temas aprobados</div>
          <div className="mt-1 text-2xl font-black text-white">
            {temarioDone} <span className="text-sm font-bold text-[#a19bb5]">/ {temarioTotal}</span>
          </div>
          <div className="mt-0.5 text-xs font-bold text-[#e879f9]">{globalPct}% del total</div>
        </div>

        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-3.5 text-center">
          <div className="text-xs font-bold text-[#a19bb5]">Promedio de notas</div>
          <div className="mt-1 text-2xl font-black text-[#86efac]">
            {avgScore20} <span className="text-sm font-bold text-[#a19bb5]">/ 20</span>
          </div>
          <div className="mt-0.5 text-xs text-[#c4b5fd]">Nota mínima aprobatoria: 18 – 20</div>
        </div>

        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-3.5 text-center">
          <div className="text-xs font-bold text-[#a19bb5]">Exámenes rendidos</div>
          <div className="mt-1 text-2xl font-black text-white">{totalExams}</div>
          <div className="mt-0.5 text-xs font-bold text-[#38bdf8]">
            {passedExams} aprobado(s)
          </div>
        </div>
      </div>

      {/* 2. Progreso real por cada curso */}
      <section className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
        <h3 className="mb-3 text-sm font-extrabold text-white">📚 Avance por curso</h3>
        <div className="space-y-2.5">
          {TEMARIO_DATA.map((course) => {
            const items = course.sections.flatMap((s) => s.items);
            const doneCount = items.filter((it) => Boolean(topicStudyState[`step_${it.step}`]?.passedAt)).length;
            const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

            return (
              <div key={course.id}>
      <CourseDiagnostics topicStudyState={topicStudyState} />
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#e2dff0]">
                    {course.emoji} {course.name}
                  </span>
                  <span className="font-mono font-bold text-[#c4b5fd]">
                    {doneCount}/{items.length} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#221c35]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#e879f9] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Historial de exámenes rendidos */}
      <section className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
        <h3 className="mb-2.5 text-sm font-extrabold text-white">📝 Últimos exámenes rendidos</h3>
        {examLogs.length === 0 ? (
          <p className="text-xs text-[#a19bb5]">
            Aún no has rendido ningún examen. Abre cualquier tema del horario y ve a la pestaña 4 (Examen).
          </p>
        ) : (
          <div className="space-y-1.5">
            {examLogs.slice(0, 10).map((entry, idx) => {
              const stepNum = Number(entry.tema.replace('step_', ''));
              const info = getTemarioStepByNumber(stepNum);
              const nota20 = Math.round(((entry.acc ?? 0) / 100) * 20);
              const fecha = new Date(entry.ts).toLocaleDateString('es-PE', {
                day: '2-digit',
                month: 'short',
              });

              return (
                <div
                  key={`${entry.ts}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-[#2c263d] bg-[#191528] px-3.5 py-2 text-xs"
                >
      <CourseDiagnostics topicStudyState={topicStudyState} />
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-bold text-white">
                      #{stepNum} · {info?.title ?? entry.tema}
                    </div>
                    <div className="text-[11px] text-[#a19bb5]">{fecha}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`font-mono text-sm font-extrabold ${
                        entry.pass ? 'text-[#86efac]' : 'text-[#fda4af]'
                      }`}
                    >
                      {nota20} / 20
                    </span>
                    <span className="block text-[10px] font-bold text-[#a19bb5]">
                      {entry.pass ? 'Aprobado' : 'Desaprobado'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Respaldo simple */}
      <section className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
        <h3 className="mb-1.5 text-sm font-extrabold text-white">💾 Guardar respaldo de notas</h3>
        <p className="mb-2.5 text-xs text-[#a19bb5]">
          Exporta tus notas para guardarlas o cárgala en otro navegador.
        </p>
        <div className="mb-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBackupText(exportBackupJson())}
            className="rounded-xl bg-[#7c3aed] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#6d28d9]"
          >
            Copiar respaldo
          </button>
          <button
            type="button"
            onClick={onDownloadHtml}
            className="rounded-xl border border-[#3b285c] bg-[#1e1830] px-3.5 py-1.5 text-xs font-bold text-[#f5d0fe] hover:border-[#e879f9]"
          >
            Descargar HTML
          </button>
        </div>
        <textarea
          value={backupText}
          onChange={(e) => setBackupText(e.target.value)}
          placeholder="Aquí aparece tu código de respaldo..."
          className="h-16 w-full rounded-lg border border-[#3b285c] bg-[#120f1d] p-2 font-mono text-[11px] text-[#f5d0fe]"
        />
        {backupText.trim().length > 0 && (
          <button
            type="button"
            onClick={() => {
              const res = importBackupJson(backupText);
              setImportStatus({ ok: res.ok, msg: res.message });
              if (res.ok) onReloadData();
            }}
            className="mt-2 rounded-xl bg-[#c026d3] px-3.5 py-1.5 text-xs font-bold text-white"
          >
            Cargar respaldo pegado
          </button>
        )}
        {importStatus && (
          <p className={`mt-1.5 text-xs font-bold ${importStatus.ok ? 'text-[#86efac]' : 'text-[#fda4af]'}`}>
            {importStatus.msg}
          </p>
        )}
      </section>
    </div>
  );
}




