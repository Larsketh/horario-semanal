import React, { useState, useMemo, useRef, useEffect } from 'react';
import { buildTopicQuiz } from '../utils/topicEngine';
import { getAnimalForAvgSeconds } from './SpeedAnimalReport';

export const Level3ShuffledGame: React.FC<{
  step: number; topicTitle: string; onBackToLevels: () => void; onNextLevel: () => void;
  onUnlockNext?: () => void;
}> = ({ step, topicTitle, onBackToLevels, onNextLevel, onUnlockNext }) => {
  const factor = useMemo(() => {
    const m = topicTitle.match(/Tabla del (\d+)/i);
    return m ? Number(m[1]) : null;
  }, [topicTitle]);

  const [seed, setSeed] = useState(0);

  const items = useMemo(() => {
    const base = factor !== null
      ? Array.from({ length: 20 }, (_, i) => ({ id: i + 1, prompt: `${factor} × ${i + 1} =`, answer: String(factor * (i + 1)) }))
      : buildTopicQuiz(step, 20).map((q, i) => ({ id: i + 1, prompt: q.q.replace(/\s*=\s*\?$/, ' ='), answer: String(q.ans).trim() }));
    const copy = [...base];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [step, factor, seed]);

  const [inputs, setInputs] = useState<string[]>(() => Array(20).fill(''));
  const [checked, setChecked] = useState(false);
  const [sec, setSec] = useState(0);
  const startRef = useRef(Date.now());
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setInputs(Array(items.length).fill(''));
    setChecked(false); setSec(0); startRef.current = Date.now();
    window.setTimeout(() => refs.current[0]?.focus(), 50);
  }, [items]);

  useEffect(() => {
    if (checked) return;
    const t = window.setInterval(() => setSec(Number(((Date.now() - startRef.current) / 1000).toFixed(1))), 200);
    return () => window.clearInterval(t);
  }, [checked]);

  const results = items.map((it, idx) => ({
    ...it,
    isRight: (inputs[idx] || '').trim().toLowerCase() === it.answer.trim().toLowerCase(),
  }));
  const hits = results.filter((r) => r.isRight).length;
  const qualified = hits >= Math.ceil(items.length * 0.7);
  useEffect(() => { if (checked && qualified && onUnlockNext) onUnlockNext(); }, [checked, qualified]);
  const avgSec = Number((Math.max(0.5, sec) / items.length).toFixed(2));
  const animal = getAnimalForAvgSeconds(avgSec);

  const renderRow = (row: typeof results[0], idx: number) => (
    <div key={`${seed}-${row.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-[#2c2544] bg-[#141122] px-3 py-1.5">
      <span className="font-mono text-sm font-black text-white">{row.prompt}</span>
      <div className="flex items-center gap-2">
        <input
          ref={(el) => { refs.current[idx] = el; }}
          type="text"
          disabled={checked}
          value={inputs[idx] || ''}
          onChange={(e) => { const c = [...inputs]; c[idx] = e.target.value; setInputs(c); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (idx + 1 < items.length) refs.current[idx + 1]?.focus();
              else setChecked(true);
            }
          }}
          className={`w-20 rounded-lg border px-2.5 py-1 text-center font-mono text-sm font-black focus:outline-none ${
            !checked ? 'border-[#453870] bg-[#1d1833] text-white focus:border-amber-400' : row.isRight ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200' : 'border-rose-500 bg-rose-950/60 text-rose-200'
          }`}
        />
        {checked && (
          <span className="min-w-[44px] text-xs font-extrabold">
            {row.isRight ? <span className="text-emerald-400">✅</span> : <span className="text-rose-300">❌ {row.answer}</span>}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-3 text-xs text-[#f4f1ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d2547] pb-2">
        <button type="button" onClick={onBackToLevels} className="rounded-lg border border-[#382e59] bg-[#1b1630] px-3 py-1 text-[11px] font-bold text-[#d8b4fe]">← Volver a Niveles</button>
        <span className="text-xs font-black uppercase text-amber-300">🔥 Nivel 3 · Desordenado (1 al 20)</span>
        <span className="rounded-lg border border-amber-400/35 bg-amber-950/30 px-2.5 py-1 font-mono font-black text-amber-300">⏱️ {sec}s</span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-1.5">{results.slice(0, 10).map((r, i) => renderRow(r, i))}</div>
        <div className="space-y-1.5">{results.slice(10, 20).map((r, i) => renderRow(r, i + 10))}</div>
      </div>
      {!checked ? (
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="rounded-xl border border-amber-400/40 bg-amber-950/40 px-4 py-2 font-bold text-amber-200">🔀 Mezclar otra vez</button>
          <button type="button" onClick={() => setChecked(true)} className="rounded-xl bg-gradient-to-r from-lime-500 to-emerald-500 px-6 py-2 text-sm font-black text-[#0b1710]">✅ Comprobar</button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3e3163] bg-[#18132b] p-3.5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{qualified ? animal.emoji : '⚠️'}</span>
            <div>
              <p className="text-[10px] font-black uppercase text-amber-300">Resultado Nivel 3 · Desordenado</p>
              <h4 className="text-sm font-black text-white">⭐ {hits}/{items.length} · ❌ Errores: {items.length - hits} · {qualified ? `⚡ ${avgSec}s/resp (${animal.name})` : 'Sin rango (<70% aciertos)'}</h4>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="rounded-xl border border-amber-400/40 bg-amber-950/40 px-3 py-2 font-bold text-amber-200">🔁 Reintentar</button>
            <button type="button" onClick={onNextLevel} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#ec4899] px-4 py-2 font-black text-white">🏆 Nivel 4 →</button>
          </div>
        </div>
      )}
    </div>
  );
};

