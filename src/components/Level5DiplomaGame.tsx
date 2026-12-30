import React, { useState, useMemo, useRef, useEffect } from 'react';
import { buildTopicQuiz } from '../utils/topicEngine';
import { loadWeakSpots } from '../utils/weakSpots';
import { SpeedAnimalReport, TimedAttemptItem } from './SpeedAnimalReport';

export const Level5DiplomaGame: React.FC<{
  step: number; topicTitle: string; onBackToLevels: () => void; onPassDiploma?: () => void;
}> = ({ step, topicTitle, onBackToLevels, onPassDiploma }) => {
  const factor = useMemo(() => {
    const m = topicTitle.match(/Tabla del (\d+)/i);
    return m ? Number(m[1]) : null;
  }, [topicTitle]);

  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => {
    const currentPool = factor !== null
      ? Array.from({ length: 12 }, (_, i) => ({
          q: `${factor} × ${i + 1} =`,
          ans: String(factor * (i + 1)),
        }))
      : buildTopicQuiz(step, 12).map((item) => ({
          q: item.q.replace(/\s*=\s*\?$/, ' ='),
          ans: String(item.ans).trim(),
        }));

    const mixedExtras: { q: string; ans: string }[] = [];
    const weak = loadWeakSpots().filter((w) => w && w.weight > 0).slice(0, 4);
    weak.forEach((w) => {
      mixedExtras.push({ q: w.q.replace(/\s*=\s*\?$/, ' ='), ans: String(w.ans).trim() });
    });

    if (step > 1) {
      const prevStep = Math.max(1, step - 1);
      const prevBank = buildTopicQuiz(prevStep, 8 - mixedExtras.length);
      prevBank.forEach((item) => {
        mixedExtras.push({ q: item.q.replace(/\s*=\s*\?$/, ' ='), ans: String(item.ans).trim() });
      });
    } else {
      const extraSame = buildTopicQuiz(step, 8 - mixedExtras.length);
      extraSame.forEach((item) => {
        mixedExtras.push({ q: item.q.replace(/\s*=\s*\?$/, ' ='), ans: String(item.ans).trim() });
      });
    }

    return [...currentPool, ...mixedExtras].slice(0, 20).sort(() => Math.random() - 0.5);
  }, [step, factor, seed]);

  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [attempts, setAttempts] = useState<TimedAttemptItem[]>([]);
  const [totalSec, setTotalSec] = useState(0);
  const sessionStartRef = useRef(Date.now());
  const qStartRef = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setIdx(0); setTyped(''); setAttempts([]); setTotalSec(0);
    sessionStartRef.current = Date.now();
    qStartRef.current = Date.now();
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [questions]);

  const done = idx >= questions.length;
  const cur = questions[idx];

  useEffect(() => {
    if (done) return;
    const t = window.setInterval(() => setTotalSec(Math.floor((Date.now() - sessionStartRef.current) / 1000)), 250);
    return () => window.clearInterval(t);
  }, [done]);

  const formatClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (done || !cur || !typed.trim()) return;
    const qSec = Number(((Date.now() - qStartRef.current) / 1000).toFixed(2));
    const ok = typed.trim().toLowerCase() === cur.ans.trim().toLowerCase();
    const nextAttempts = [...attempts, { q: cur.q, userAns: typed.trim(), correctAns: cur.ans, isRight: ok, seconds: qSec }];
    setAttempts(nextAttempts);
    setTyped('');
    qStartRef.current = Date.now();

    if (idx + 1 >= questions.length && nextAttempts.filter((a) => a.isRight).length >= 18 && onPassDiploma) {
      onPassDiploma();
    }
    setIdx((i) => i + 1);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const hits = attempts.filter((a) => a.isRight).length;
  const portalOpened = done && hits >= 18;

  return (
    <div className="space-y-3 text-xs text-[#f4f1ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d2547] pb-2">
        <button type="button" onClick={onBackToLevels} className="rounded-lg border border-[#382e59] bg-[#1b1630] px-3 py-1 text-[11px] font-bold text-[#d8b4fe]">← Volver a Niveles</button>
        <span className="text-xs font-black uppercase text-emerald-300">🐉 Nivel 5 · El Portal del End ({topicTitle})</span>
        <span className="text-[11px] font-bold text-emerald-200">👁️ Ojos de Ender: ≥ 18/20</span>
      </div>

      {!done && cur ? (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-emerald-400/50 bg-gradient-to-b from-[#142923] via-[#171c2b] to-[#1e122e] p-5 text-white shadow-xl">
          <div className="flex items-center justify-between text-xs font-black text-emerald-200">
            <span>⏱️ Tiempo: {formatClock(totalSec)}</span>
            <span>👁️ Ojos de Ender: {hits}/20 · Reto {idx + 1}/{questions.length}</span>
          </div>

          <div className="my-6 flex flex-col items-center justify-center gap-3">
            <div className="text-3xl font-black tracking-wide sm:text-4xl">{cur.q}</div>
            <input
              ref={inputRef}
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="?"
              className="h-14 w-32 rounded-xl border-2 border-emerald-300/80 bg-white text-center font-mono text-2xl font-black text-[#0f172a] shadow-inner focus:border-amber-300 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" className="rounded-xl bg-gradient-to-r from-lime-500 to-emerald-500 px-7 py-2.5 text-sm font-black text-[#09170e] shadow-lg transition hover:brightness-110">
              🗡️ Colocar Ojo de Ender
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {portalOpened && (
            <div className="rounded-2xl border-2 border-emerald-400/70 bg-gradient-to-r from-[#112922] via-[#1f192e] to-[#281b10] p-4 text-center shadow-xl">
              <div className="text-3xl">🐉🌌</div>
              <h3 className="mt-1 text-base font-black uppercase tracking-wider text-emerald-300">¡LOGRO DESBLOQUEADO: PORTAL DEL END ABIERTO · {topicTitle}!</h3>
              <p className="mt-0.5 text-xs text-[#e2e8f0]">Encendiste <strong>{hits}/20 Ojos de Ender</strong> en <strong>{formatClock(totalSec)}</strong> y venciste al Dragón del End. ¡Tema dominado!</p>
            </div>
          )}
          <SpeedAnimalReport attempts={attempts} onNextStage={onBackToLevels} nextLabel="🎮 Volver a Niveles (1 · 2 · 3 · 4 · 5) →" />
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="w-full rounded-xl border border-emerald-400/40 bg-emerald-950/35 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/45">
            🔁 Volver a entrar al Portal del End (20 retos)
          </button>
        </div>
      )}
    </div>
  );
};

