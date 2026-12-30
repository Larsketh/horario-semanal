import React, { useState, useEffect } from 'react';

export const MasteryLoopTool: React.FC<{
  topicKey: string;
  blankMode: boolean;
  onToggleBlankMode: () => void;
  onSetBlankMode?: (val: boolean) => void;
}> = ({ topicKey, blankMode, onToggleBlankMode, onSetBlankMode }) => {
  const storageKey = `mastery_loop_v2_${topicKey}`;
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(2);
  const [preGuess, setPreGuess] = useState('');
  const [recallText, setRecallText] = useState('');
  const [redGaps, setRedGaps] = useState('');
  const [mastered100, setMastered100] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved) {
        setPreGuess(saved.preGuess || ''); setRecallText(saved.recallText || '');
        setRedGaps(saved.redGaps || ''); setMastered100(Boolean(saved.mastered100));
      } else {
        setPreGuess(''); setRecallText(''); setRedGaps(''); setMastered100(false);
      }
    } catch {}
  }, [storageKey]);

  const save = (next: { preGuess?: string; recallText?: string; redGaps?: string; mastered100?: boolean }) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        preGuess: next.preGuess ?? preGuess,
        recallText: next.recallText ?? recallText,
        redGaps: next.redGaps ?? redGaps,
        mastered100: next.mastered100 ?? mastered100,
      }));
    } catch {}
  };

  const goPhase = (p: 1 | 2 | 3 | 4) => {
    setPhase(p);
    if (onSetBlankMode) onSetBlankMode(p === 1 || p === 3);
    else if ((p === 1 || p === 3) !== blankMode) onToggleBlankMode();
  };

  const steps = [
    { id: 1 as const, label: '1. Pre-Prueba' },
    { id: 2 as const, label: '2. Leer 1 Vez' },
    { id: 3 as const, label: '3. Hoja en Blanco' },
    { id: 4 as const, label: '4. Auditoría Roja 100%' },
  ];

  return (
    <div className="mb-3 rounded-xl border border-[#3a2f57] bg-[#161324] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-black text-[#e9d5ff]">🧠 Método Mastery Loop (Dominio por Bloques)</span>
        {mastered100 && <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">✅ Dominado al 100%</span>}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {steps.map((s) => (
          <button key={s.id} type="button" onClick={() => goPhase(s.id)} className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${phase === s.id ? 'bg-[#9333ea] text-white' : 'border border-[#2f2944] bg-[#1e1a2e] text-[#b4adc9] hover:text-white'}`}>{s.label}</button>
        ))}
      </div>
      {phase === 1 && (
        <div className="mt-2.5 space-y-2 border-t border-[#29233d] pt-2.5">
          <p className="text-[11px] text-[#d8b4fe]"><strong>Paso 1 (Pre-Prueba):</strong> Antes de ver la teoría, escribe qué crees que trata este tema o qué regla aplica.</p>
          <textarea rows={2} value={preGuess} onChange={(e) => { setPreGuess(e.target.value); save({ preGuess: e.target.value }); }} placeholder="Adivina la idea o fórmula antes de leer..." className="w-full rounded-lg border border-[#322b47] bg-[#100e1a] p-2 text-xs text-white placeholder-[#6d6685] focus:border-[#a855f7] focus:outline-none" />
          <button type="button" onClick={() => goPhase(2)} className="rounded-lg bg-[#9333ea] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#a855f7]">Continuar a Leer 1 Vez →</button>
        </div>
      )}
      {phase === 2 && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#29233d] pt-2.5">
          <p className="text-[11px] text-[#cbd5e1]"><strong>Paso 2 (Leer 1 Vez):</strong> Lee la ficha una sola vez entendiendo el <em>porqué</em>. Prohibido releer.</p>
          <button type="button" onClick={() => goPhase(3)} className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-500">Cerrar Teoría → Hoja en Blanco</button>
        </div>
      )}
      {phase === 3 && (
        <div className="mt-2.5 space-y-2 border-t border-[#29233d] pt-2.5">
          <p className="text-[11px] text-amber-200"><strong>Paso 3 (Hoja en Blanco):</strong> Teoría oculta. Reconstruye desde cero las fórmulas, pasos y reglas sin mirar.</p>
          <textarea rows={3} value={recallText} onChange={(e) => { setRecallText(e.target.value); save({ recallText: e.target.value }); }} placeholder="Escribe aquí todo lo que recuerdes de memoria..." className="w-full rounded-lg border border-amber-500/35 bg-[#100e1a] p-2 text-xs text-white placeholder-[#6d6685] focus:border-amber-400 focus:outline-none" />
          <button type="button" onClick={() => goPhase(4)} className="rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500">Abrir Teoría → Auditoría en Rojo</button>
        </div>
      )}
      {phase === 4 && (
        <div className="mt-2.5 space-y-2 border-t border-[#29233d] pt-2.5">
          <p className="text-[11px] text-rose-200"><strong>Paso 4 (Auditoría Roja + Feynman):</strong> Compara con la ficha abajo, anota tus vacíos en rojo y explícalo en voz alta.</p>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="rounded-lg border border-[#2f2944] bg-[#100e1a] p-2 text-[11px] text-[#cbd5e1]"><span className="block font-bold text-[#a39eb5]">Tu Hoja en Blanco:</span><p className="mt-1 whitespace-pre-wrap">{recallText || '(Vacío)'}</p></div>
            <textarea rows={2} value={redGaps} onChange={(e) => { setRedGaps(e.target.value); save({ redGaps: e.target.value }); }} placeholder="🔴 Marca en rojo lo que olvidaste o fallaste..." className="w-full rounded-lg border border-rose-500/35 bg-[#140e16] p-2 text-xs text-rose-100 placeholder-[#7a5d6b] focus:border-rose-400 focus:outline-none" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => goPhase(3)} className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-900/40">🔁 Repetir Hoja en Blanco</button>
            <button type="button" onClick={() => { setMastered100(true); save({ mastered100: true }); }} className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500">✅ Logrado al 100% sin ayuda</button>
          </div>
        </div>
      )}
    </div>
  );
};
