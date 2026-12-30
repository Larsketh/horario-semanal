import { createPortal } from 'react-dom';
import {
  activateDayAdaptation,
  clearTodayAdaptation,
  getWeeklySleepSummary,
  resolveLiveAdaptation,
  type ActiveDayAdaptation,
  type DayScenarioId,
} from '../utils/dayAdapter';

interface Props {
  open: boolean;
  current: ActiveDayAdaptation | null;
  onClose: () => void;
  onChanged: (next: ActiveDayAdaptation | null) => void;
}

const SCENARIOS: { id: DayScenarioId; emoji: string; label: string; desc: string }[] = [
  { id: 'all_nighter', emoji: '😴', label: 'Me amanecí / Dormí mal', desc: 'Calcula ciclos de 90 min (3h) según tu reloj + reacomoda comidas, limpieza y estudio' },
  { id: 'woke_late', emoji: '⏰', label: 'Desperté tarde / Perdí la mañana', desc: 'Evalúa tu hora, da consejo/premio y reorganiza todo el día sin atrasarte' },
  { id: 'outing', emoji: '🚶', label: 'Salida / Trámite / Mandado', desc: 'Pausa automática hasta que pulses "Ya volví" al regresar a casa' },
  { id: 'power_outage', emoji: '⚡', label: 'Corte de luz / Sin internet', desc: 'Modo cuaderno en papel + limpieza física + test al volver la luz' },
  { id: 'unwell', emoji: '🤒', label: 'Malestar / Dolor / Calor fuerte', desc: 'Reposo + suspende esfuerzo pesado + 15 min suaves sin perder racha' },
  { id: 'noise_visitors', emoji: '🏠', label: 'Visitas en casa / Bulla', desc: 'Niveles mecánicos con audífonos ahora + teoría profunda en silencio' },
];

export function DayAdapterModal({ open, current, onClose, onChanged }: Props) {
  if (!open) return null;
  const sleepSummary = getWeeklySleepSummary();

  return createPortal(
    <div onClick={onClose} className="fixed inset-0 z-[999] flex h-[100dvh] w-screen items-center justify-center bg-black/80 p-4">
      <div onClick={(e) => e.stopPropagation()} className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#581c87] bg-gradient-to-br from-[#181426] to-[#110f1a] p-5 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2b2440] pb-3">
          <div>
            <h2 className="text-base font-black text-[#f5d0fe]">🔄 Adaptar Horario del Día (Automático)</h2>
            <p className="text-[11px] text-[#a19bb5]">Reorganiza comidas, limpieza, sueño y estudio según la hora actual con base científica</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#3b285c] bg-[#211a36] text-xs font-bold text-[#f5d0fe]">✕</button>
        </div>

        {/* Seguimiento Semanal Gradual del Sueño */}
        <div className="mt-3 rounded-xl border border-indigo-500/35 bg-[#14172b] p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-indigo-200">🌙 Seguimiento Semanal de Sueño ({sleepSummary.validDaysCount} días válidos)</span>
            <span className="rounded bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-200">
              Meta semanal: {sleepSummary.recommendedBedLabel} → {sleepSummary.recommendedWakeLabel}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#cbd5e1]">{sleepSummary.weeklyTip}</p>
        </div>

        {current && (
          <div className="mt-3.5 space-y-2.5 rounded-xl border border-amber-500/45 bg-amber-950/25 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-amber-200">{current.emoji} {current.title}</span>
              <button
                type="button"
                onClick={() => { clearTodayAdaptation(); onChanged(null); }}
                className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-900/60"
              >
                Volver a horario normal
              </button>
            </div>

            {current.wakeDiagnosis && (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/30 p-2.5">
                <div className="font-black text-emerald-300">{current.wakeDiagnosis.badge}</div>
                <p className="mt-0.5 text-[11px] text-[#e2e8f0]">{current.wakeDiagnosis.message}</p>
                <p className="mt-1 text-[11px] font-bold text-amber-300">🏆 {current.wakeDiagnosis.reward}</p>
              </div>
            )}

            <div className="space-y-1.5">
              {current.planSteps.map((st, i) => (
                <div key={i} className="rounded-lg border border-amber-500/20 bg-[#13111c] p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[11px] font-bold text-amber-300">
                    <span>{st.time} · {st.action}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[#e9d5ff]">{st.category}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#d4d4d8]">{st.detail}</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#c4b5fd]">🧠 <strong>Fundamento científico:</strong> {current.scienceRule}</p>
          </div>
        )}

        <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                const next = activateDayAdaptation(sc.id);
                onChanged(next);
              }}
              className={`rounded-xl border p-3 text-left transition hover:border-[#e879f9] ${
                current?.scenario === sc.id
                  ? 'border-amber-400 bg-amber-950/30'
                  : 'border-[#2c263d] bg-[#141220] hover:bg-[#1c1730]'
              }`}
            >
              <div className="text-xs font-extrabold text-white">{sc.emoji} {sc.label}</div>
              <p className="mt-1 text-[11px] leading-snug text-[#a19bb5]">{sc.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

