import React, { useState, useMemo, useRef, useEffect } from 'react';
import { buildTopicQuiz } from '../utils/topicEngine';
import { SpeedAnimalReport, TimedAttemptItem } from './SpeedAnimalReport';

export const Level4MultipleGame: React.FC<{
  step: number; topicTitle: string; onBackToLevels: () => void; onNextLevel: () => void;
  onUnlockNext?: () => void;
}> = ({ step, topicTitle, onBackToLevels, onNextLevel, onUnlockNext }) => {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => buildTopicQuiz(step, 15), [step, seed]);

  const [idx, setIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [fails, setFails] = useState(0);
  const [attempts, setAttempts] = useState<TimedAttemptItem[]>([]);
  const [flash, setFlash] = useState<{ opt: string; ok: boolean } | null>(null);
  const [liveSec, setLiveSec] = useState(0);
  const qStartRef = useRef(Date.now());

  useEffect(() => {
    setIdx(0); setHits(0); setFails(0); setAttempts([]); setFlash(null); setLiveSec(0);
    qStartRef.current = Date.now();
  }, [questions]);

  const done = idx >= questions.length;
  const cur = questions[idx];

  useEffect(() => {
    if (done) return;
    const t = window.setInterval(() => setLiveSec(Number(((Date.now() - qStartRef.current) / 1000).toFixed(1))), 150);
    return () => window.clearInterval(t);
  }, [done, idx]);

  const handlePick = (opt: string) => {
    if (done || flash || !cur) return;
    const sec = Number(((Date.now() - qStartRef.current) / 1000).toFixed(2));
    const ok = opt.trim().toLowerCase() === String(cur.ans).trim().toLowerCase();
    setFlash({ opt, ok });
    if (ok) setHits((h) => h + 1); else setFails((f) => f + 1);
    setAttempts((prev) => [...prev, { q: cur.q, userAns: opt, correctAns: String(cur.ans), isRight: ok, seconds: sec }]);

    window.setTimeout(() => {
      setFlash(null);
      setIdx((i) => i + 1);
      qStartRef.current = Date.now();
      setLiveSec(0);
    }, 320);
  };

  const pct = Math.round(((hits + fails) / questions.length) * 100);
  useEffect(() => { if (done && hits >= Math.ceil(questions.length * 0.7) && onUnlockNext) onUnlockNext(); }, [done, hits]);

  return (
    <div className="space-y-3 text-xs text-[#f4f1ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d2547] pb-2">
        <button type="button" onClick={onBackToLevels} className="rounded-lg border border-[#382e59] bg-[#1b1630] px-3 py-1 text-[11px] font-bold text-[#d8b4fe]">← Volver a Niveles</button>
        <span className="text-xs font-black uppercase text-fuchsia-300">🎯 Nivel 4 · Respuesta Múltiple ({topicTitle})</span>
        <span className="rounded-lg border border-amber-400/35 bg-amber-950/30 px-2.5 py-1 font-mono font-black text-amber-300">⚡ {liveSec}s</span>
      </div>

      {!done && cur ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[120px_1fr]">
          {/* Panel lateral izquierdo estilo tablasdemultiplicar.com */}
          <div className="flex flex-row justify-around gap-2 rounded-xl border border-[#2d2547] bg-[#131020] p-2.5 md:flex-col md:justify-start">
            <div className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-center font-black text-white">
              <div className="text-sm">✓ {hits}</div>
              <div className="text-[10px] opacity-90">{hits}/{questions.length}</div>
            </div>
            <div className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-center font-black text-white">
              <div className="text-sm">✗ {fails}</div>
              <div className="text-[10px] opacity-90">{fails}/{questions.length}</div>
            </div>
            <div className="rounded-lg bg-sky-600 px-2.5 py-1.5 text-center font-black text-white">
              <div className="text-sm">⏱ {pct}%</div>
              <div className="text-[10px] opacity-90">{hits + fails}/{questions.length}</div>
            </div>
          </div>

          {/* Tablero principal pregunta azul + 4 botones grandes */}
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-6 text-center text-2xl font-black text-white shadow-lg sm:text-3xl">
              {cur.q.replace(/\s*=\s*\?$/, '')}
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {cur.opts.map((opt, i) => {
                const isPicked = flash?.opt === opt;
                return (
                  <button
                    key={`${opt}-${i}`}
                    type="button"
                    onClick={() => handlePick(opt)}
                    className={`rounded-xl px-4 py-4 text-lg font-black shadow transition ${
                      isPicked
                        ? flash?.ok
                          ? 'bg-emerald-500 text-white ring-2 ring-emerald-200'
                          : 'bg-rose-600 text-white ring-2 ring-rose-200'
                        : 'bg-amber-500 text-[#161005] hover:bg-amber-400'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <SpeedAnimalReport attempts={attempts} onNextStage={onNextLevel} nextLabel="🏆 Pasar a Nivel 5 · Examen Final (Nota 18–20) →" />
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="w-full rounded-xl border border-amber-400/40 bg-amber-950/35 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900/45">
            🔁 Volver a jugar Nivel 4 (15 preguntas)
          </button>
        </div>
      )}
    </div>
  );
};

