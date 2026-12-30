import React, { useState, useMemo, useRef, useEffect } from 'react';
import { buildTopicQuiz } from '../utils/topicEngine';
import { getAnimalForAvgSeconds } from './SpeedAnimalReport';

interface OrderItem {
  id: number;
  prompt: string;
  answer: string;
}

export const Level1OrderGame: React.FC<{
  step: number;
  topicTitle: string;
  onBackToLevels: () => void;
  onNextLevel: () => void;
  onUnlockNext?: () => void;
}> = ({ step, topicTitle, onBackToLevels, onNextLevel, onUnlockNext }) => {
  const tableMatch = topicTitle.match(/Tabla del (\d+)/i);
  const factor = tableMatch ? Number(tableMatch[1]) : null;

  const items: OrderItem[] = useMemo(() => {
    if (factor !== null) {
      return Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        prompt: `${factor} × ${i + 1} =`,
        answer: String(factor * (i + 1)),
      }));
    }
    const quiz = buildTopicQuiz(step, 20);
    return quiz.map((q, i) => ({
      id: i + 1,
      prompt: q.q.replace(/\s*=\s*\?$/, ' ='),
      answer: String(q.ans).trim(),
    }));
  }, [step, factor]);

  const [inputs, setInputs] = useState<string[]>(() => Array(20).fill(''));
  const [checked, setChecked] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const startRef = useRef<number>(Date.now());
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setInputs(Array(items.length).fill(''));
    setChecked(false);
    setElapsedSec(0);
    startRef.current = Date.now();
    window.setTimeout(() => inputRefs.current[0]?.focus(), 50);
  }, [items]);

  useEffect(() => {
    if (checked) return;
    const t = window.setInterval(() => {
      setElapsedSec(Number(((Date.now() - startRef.current) / 1000).toFixed(1)));
    }, 200);
    return () => window.clearInterval(t);
  }, [checked]);

  const handleCheck = () => {
    setElapsedSec(Number(((Date.now() - startRef.current) / 1000).toFixed(1)));
    setChecked(true);
  };

  const handleReset = () => {
    setInputs(Array(items.length).fill(''));
    setChecked(false);
    setElapsedSec(0);
    startRef.current = Date.now();
    window.setTimeout(() => inputRefs.current[0]?.focus(), 50);
  };

  const results = items.map((it, idx) => {
    const isRight = (inputs[idx] || '').trim().toLowerCase() === it.answer.trim().toLowerCase();
    return { ...it, userVal: inputs[idx] || '', isRight };
  });

  const hits = results.filter((r) => r.isRight).length;
  const fails = items.length - hits;
  const avgSec = Number((Math.max(0.5, elapsedSec) / items.length).toFixed(2));
  const qualified = hits >= Math.ceil(items.length * 0.7);
  useEffect(() => { if (checked && qualified && onUnlockNext) onUnlockNext(); }, [checked, qualified]);
  const animal = getAnimalForAvgSeconds(avgSec);

  const leftCol = results.slice(0, 10);
  const rightCol = results.slice(10, 20);

  const renderRow = (row: typeof results[0], idx: number) => (
    <div key={row.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#2c2544] bg-[#141122] px-3 py-1.5">
      <span className="font-mono text-sm font-black text-white">{row.prompt}</span>
      <div className="flex items-center gap-2">
        <input
          ref={(el) => { inputRefs.current[idx] = el; }}
          type="text"
          disabled={checked}
          value={inputs[idx] || ''}
          onChange={(e) => {
            const copy = [...inputs];
            copy[idx] = e.target.value;
            setInputs(copy);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (idx + 1 < items.length) inputRefs.current[idx + 1]?.focus();
              else handleCheck();
            }
          }}
          className={`w-20 rounded-lg border px-2.5 py-1 text-center font-mono text-sm font-black transition focus:outline-none ${
            !checked
              ? 'border-[#453870] bg-[#1d1833] text-white focus:border-sky-400'
              : row.isRight
              ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
              : 'border-rose-500 bg-rose-950/60 text-rose-200'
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
    <div className="space-y-4 text-xs text-[#f4f1ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d2547] pb-2.5">
        <button type="button" onClick={onBackToLevels} className="rounded-lg border border-[#382e59] bg-[#1b1630] px-3 py-1 text-[11px] font-bold text-[#d8b4fe] hover:text-white">
          ← Volver a Niveles
        </button>
        <span className="text-xs font-black uppercase tracking-wider text-sky-300">
          🎯 Nivel 1 · En Orden ({topicTitle})
        </span>
        <span className="rounded-lg border border-amber-400/35 bg-amber-950/30 px-2.5 py-1 font-mono text-xs font-black text-amber-300">
          ⏱️ {elapsedSec}s
        </span>
      </div>

      <p className="text-xs text-[#cbd5e1]">
        Escribe las respuestas en orden (pulsa <strong className="text-white">Enter</strong> para saltar al siguiente cuadro) y luego pulsa <strong className="text-emerald-300">Comprobar</strong>.
      </p>

      {/* Cuadrícula de 2 columnas estilo tablasdemultiplicar.com */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-2">{leftCol.map((r, i) => renderRow(r, i))}</div>
        <div className="space-y-2">{rightCol.map((r, i) => renderRow(r, i + 10))}</div>
      </div>

      {!checked ? (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleCheck}
            className="rounded-xl bg-gradient-to-r from-lime-500 to-emerald-500 px-6 py-2.5 text-sm font-black text-[#0b1710] shadow-lg transition hover:brightness-110"
          >
            ✅ Comprobar
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-[#3e3163] bg-[#18132b] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{qualified ? animal.emoji : '⚠️'}</span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-amber-300">Resultado Nivel 1 · En Orden</p>
                <h4 className="text-base font-black text-white">
                  ⭐ Puntuación: {hits}/{items.length} · ❌ Errores: {fails} · {qualified ? `⚡ ${avgSec}s/resp (${animal.name})` : 'Sin rango (necesitas ≥70% aciertos)'}
                </h4>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleReset} className="rounded-xl border border-amber-400/40 bg-amber-950/40 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900/50">
                🔁 Reintentar Nivel 1
              </button>
              <button type="button" onClick={onNextLevel} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#ec4899] px-4 py-2 text-xs font-black text-white shadow-lg hover:brightness-110">
                ⚡ Pasar a Nivel 2 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};




