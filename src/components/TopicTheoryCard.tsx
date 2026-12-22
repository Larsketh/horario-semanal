import { useState } from 'react';
import { getTopicLesson } from '../utils/topicEngine';
import { getVisualDiagramForStep } from '../utils/visualScienceHelper';
import type { TemarioFlatStep } from '../utils/temarioSchedule';

export function TopicTheoryCard({ step, stepMeta, mastered }: { step: number; stepMeta?: TemarioFlatStep | null; mastered: boolean }) {
  const [hide, setHide] = useState<Record<string, boolean>>({});
  const [reps, setReps] = useState({ guia: 0, solo: 0, mix: 0 });
  const lesson = getTopicLesson(step);
  const diagram = getVisualDiagramForStep(step);
  const padStep = String(step).padStart(2, '0');
  const m = stepMeta?.title.match(/Tabla del (\d+)/i);
  const f = m ? Number(m[1]) : null;
  const totalReps = reps.guia + reps.solo + reps.mix;
  const learned = mastered || totalReps >= 11;
  const toggle = (k: string) => (e: React.MouseEvent) => { e.stopPropagation(); setHide((p) => ({ ...p, [k]: !p[k] })); };
  return (
    <div className="mx-auto max-w-4xl select-none bg-[#121118] p-5 text-[#e4e4e7] transition-all duration-300 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262436] pb-3">
        <div>
          <span className="rounded-full border border-[#4c1d95] bg-[#1c1530] px-2.5 py-0.5 text-[11px] font-bold text-[#c4b5fd]">{stepMeta?.stageName ?? 'Fase 1'}</span>
          <h2 className="mt-1 text-2xl font-black text-white"><span className="mr-2 font-mono text-[#a855f7]">{padStep}.</span>{stepMeta?.title ?? `Tema #${step}`}</h2>
        </div>
        <div className="flex items-center gap-2">
          {learned && <span className="animate-pulse rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-1 text-xs font-extrabold text-emerald-300">✔ Aprendido</span>}
          <span className="rounded-lg border border-[#2a2738] bg-[#191722] px-3 py-1 font-mono text-xs font-bold text-[#f0abfc]">Paso {padStep} / 420</span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[#272536] bg-[#191822] p-3.5 transition-all duration-300">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase text-[#38bdf8]">🛠️ 1. Qué hacer paso a paso</span>
          <button type="button" onClick={toggle('pasos')} className="rounded bg-[#262436] px-2 py-0.5 text-[10px] font-bold text-[#c4b5fd] hover:bg-[#7c3aed] hover:text-white">{hide.pasos ? 'Mostrar' : 'Ocultar'}</button>
        </div>
        <div className={`overflow-hidden transition-all duration-300 ${hide.pasos ? 'max-h-0 opacity-0' : 'mt-2.5 max-h-96 opacity-100'}`}>
          <div className="grid gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[#242232] bg-[#13121a] p-2.5"><span className="font-mono font-bold text-[#38bdf8]">PASO 1 →</span> Detecta datos e incógnita.</div>
            <div className="rounded-lg border border-[#242232] bg-[#13121a] p-2.5"><span className="font-mono font-bold text-[#a855f7]">PASO 2 →</span> {lesson.otherWay}</div>
            <div className="rounded-lg border border-[#242232] bg-[#13121a] p-2.5"><span className="font-mono font-bold text-[#34d399]">PASO 3 ✔</span> Comprueba al revés.</div>
          </div>
        </div>
      </div>

      <div className="mt-3.5 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-[#3b285c] bg-[#1b1629] p-3.5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-[#f0abfc]">🔒 2. Fijo (Memorizar)</span>
            <button type="button" onClick={toggle('fijo')} className="rounded bg-[#2d2247] px-2 py-0.5 text-[10px] font-bold text-[#f0abfc] hover:bg-[#7c3aed] hover:text-white">{hide.fijo ? 'Mostrar' : 'Ocultar'}</button>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${hide.fijo ? 'max-h-0 opacity-0' : 'mt-1.5 max-h-40 opacity-100'}`}>
            <p className="text-xs font-semibold leading-relaxed text-white">{lesson.keyRule}</p>
          </div>
        </div>
        <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-[#fbbf24]">🔄 3. Qué cambia</span>
            <button type="button" onClick={toggle('cambia')} className="rounded bg-[#262436] px-2 py-0.5 text-[10px] font-bold text-[#fde68a] hover:bg-[#7c3aed] hover:text-white">{hide.cambia ? 'Mostrar' : 'Ocultar'}</button>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${hide.cambia ? 'max-h-0 opacity-0' : 'mt-1.5 max-h-40 opacity-100'}`}>
            <p className="text-xs leading-relaxed text-[#d4d4d8]">{lesson.whatChanges}</p>
          </div>
        </div>
      </div>
      {diagram && (
        <div className="mt-3.5 rounded-xl border border-[#272536] bg-[#191822] p-3.5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-[#f472b6]">{diagram.title}</span>
            <button type="button" onClick={toggle('diag')} className="rounded bg-[#262436] px-2 py-0.5 text-[10px] font-bold text-[#f9a8d4] hover:bg-[#7c3aed] hover:text-white">{hide.diag ? 'Mostrar' : 'Ocultar'}</button>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${hide.diag ? 'max-h-0 opacity-0' : 'mt-2 max-h-96 opacity-100'}`}>
            <div className="space-y-1.5 font-mono text-xs">
              {diagram.steps.map((st, idx) => (
                <div key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#13121a] px-3 py-1.5">
                  <span className="font-bold text-[#93c5fd]">{st.left}</span><span className="font-black text-[#e879f9]">{st.arrow}</span><span className="font-bold text-[#86efac]">{st.right}</span><span className="text-[11px] text-[#a1a1aa]">{st.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {f !== null && (
        <div className="mt-3.5 rounded-xl border border-[#272536] bg-[#191822] p-3.5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-[#f472b6]">📊 Tabla Visual del {f} (1 al 20)</span>
            <button type="button" onClick={toggle('tabla')} className="rounded bg-[#262436] px-2 py-0.5 text-[10px] font-bold text-[#f9a8d4] hover:bg-[#7c3aed] hover:text-white">{hide.tabla ? 'Mostrar tabla' : 'Ocultar tabla'}</button>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${hide.tabla ? 'max-h-0 opacity-0' : 'mt-2 max-h-[520px] opacity-100'}`}>
            <div className="grid grid-cols-1 gap-1.5 font-mono text-xs sm:grid-cols-2">
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="contents">
                  <div className="flex justify-between rounded bg-[#13121a] px-3 py-1"><span className="text-[#c4b5fd]">{f} × {i + 1}</span><strong className="text-[#86efac]">= {f * (i + 1)}</strong></div>
                  <div className="flex justify-between rounded bg-[#13121a] px-3 py-1"><span className="text-[#c4b5fd]">{f} × {i + 11}</span><strong className="text-[#86efac]">= {f * (i + 11)}</strong></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-3.5 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5">
          <div className="text-[11px] font-extrabold uppercase text-[#f472b6]">🔁 4. Toca para contar repeticiones</div>
          <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] font-bold">
            <button type="button" onClick={(e) => { e.stopPropagation(); setReps((r) => ({ ...r, guia: Math.min(3, r.guia + 1) })); }} className="rounded-lg border border-[#3b285c] bg-[#272534] px-2.5 py-1 text-[#93c5fd] transition active:scale-95">Con guía: {reps.guia}/3 {reps.guia >= 3 ? '✔' : ''}</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); setReps((r) => ({ ...r, solo: Math.min(5, r.solo + 1) })); }} className="rounded-lg border border-[#3b285c] bg-[#272534] px-2.5 py-1 text-[#c4b5fd] transition active:scale-95">Solo: {reps.solo}/5 {reps.solo >= 5 ? '✔' : ''}</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); setReps((r) => ({ ...r, mix: Math.min(3, r.mix + 1) })); }} className="rounded-lg border border-[#3b285c] bg-[#272534] px-2.5 py-1 text-[#f0abfc] transition active:scale-95">Mezclado: {reps.mix}/3 {reps.mix >= 3 ? '✔' : ''}</button>
          </div>
        </div>
        <div className={`rounded-xl border p-3.5 transition-all duration-500 ${learned ? 'border-emerald-400 bg-emerald-950/50 shadow-lg shadow-emerald-950/40' : 'border-[#14532d] bg-[#0f2419]'}`}>
          <div className="text-[11px] font-extrabold uppercase text-[#86efac]">{learned ? '🏆 ¡Tema Dominado y Aprendido!' : '✅ 5. Cómo saber que ya lo sé'}</div>
          <ul className="mt-1.5 space-y-1 text-xs text-[#dcfce7]">
            <li>✔ Lo explicas en 10s con palabras simples.</li>
            <li>✔ Completas las 11 repeticiones ({totalReps}/11) sin mirar la tabla.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

