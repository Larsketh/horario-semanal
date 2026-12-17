import { useEffect, useRef, useState } from 'react';
import { buildWeeklyQuestions } from '../utils/quizEngine';
import type { SatScoreRecord, WeeklyQuestion } from '../utils/types';

interface WeeklyFail {
  cat: string;
  q: string;
  yours: string | number;
  right: string | number;
}

interface WeeklyTestModalProps {
  initialMode: 'test' | 'progress';
  satScores: SatScoreRecord[];
  onSaveScore: (record: SatScoreRecord) => void;
}

export function WeeklyTestModal({
  initialMode,
  satScores,
  onSaveScore,
}: WeeklyTestModalProps) {
  const [mode, setMode] = useState<'intro' | 'quiz' | 'result' | 'progress'>(
    initialMode === 'progress' ? 'progress' : 'intro',
  );
  const [questions, setQuestions] = useState<WeeklyQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fails, setFails] = useState<WeeklyFail[]>([]);
  const [timeLeft, setTimeLeft] = useState(900);
  const scoreRef = useRef(0);
  const failsRef = useRef<WeeklyFail[]>([]);
  const onSaveScoreRef = useRef(onSaveScore);
  onSaveScoreRef.current = onSaveScore;

  useEffect(() => {
    setMode(initialMode === 'progress' ? 'progress' : 'intro');
  }, [initialMode]);

  const finishTest = (finalScore: number, finalFails: WeeklyFail[]) => {
    const dateStr = new Date().toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
    });
    onSaveScoreRef.current({
      date: dateStr,
      score: finalScore,
      fails: finalFails.map((f) => f.cat),
    });
    setScore(finalScore);
    setFails(finalFails);
    setMode('result');
  };

  useEffect(() => {
    if (mode !== 'quiz') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishTest(scoreRef.current, failsRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const startTest = () => {
    setQuestions(buildWeeklyQuestions());
    setIdx(0);
    scoreRef.current = 0;
    failsRef.current = [];
    setScore(0);
    setFails([]);
    setTimeLeft(900);
    setMode('quiz');
  };

  const answerQuestion = (val: string | number) => {
    const cur = questions[idx];
    const isRight = String(val) === String(cur.ans);
    const nextScore = isRight ? scoreRef.current + 1 : scoreRef.current;
    const nextFails = isRight
      ? failsRef.current
      : [...failsRef.current, { cat: cur.cat, q: cur.q, yours: val, right: cur.ans }];

    scoreRef.current = nextScore;
    failsRef.current = nextFails;

    const nextIdx = idx + 1;
    if (nextIdx >= questions.length) {
      finishTest(nextScore, nextFails);
    } else {
      setScore(nextScore);
      setFails(nextFails);
      setIdx(nextIdx);
    }
  };

  if (mode === 'progress') {
    if (!satScores.length) {
      return (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          <p className="mb-3 text-sm text-[#d8b4fe]">
            Aún no tienes notas registradas. Rinde primero el <strong>Test Semanal</strong> de las
            8:30 AM.
          </p>
          <button
            type="button"
            onClick={() => setMode('intro')}
            className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
          >
            Ir al Test Semanal →
          </button>
        </div>
      );
    }

    const avg = (satScores.reduce((a, b) => a + b.score, 0) / satScores.length).toFixed(1);
    return (
      <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-extrabold text-[#f0abfc] tabular-nums-ui">
            📈 Promedio General: {avg} / 20
          </span>
          <span className="text-xs text-[#a19bb5] tabular-nums-ui">
            Tests rendidos: {satScores.length}
          </span>
        </div>
        <div className="space-y-2">
          {satScores
            .slice()
            .reverse()
            .map((r, i) => {
              const weak = r.fails.length ? [...new Set(r.fails)].join(', ') : 'Ninguno (Perfecto)';
              return (
                <div
                  key={`${r.date}-${i}`}
                  className="flex items-center justify-between rounded-xl border border-[#352754] bg-[#1a152b] px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <strong className="text-[#f4f3f8]">Sábado ({r.date})</strong>
                    <span className="block text-xs text-[#a19bb5]">Reforzar: {weak}</span>
                  </div>
                  <div
                    className={`font-mono-tabular text-base font-black ${
                      r.score >= 14 ? 'text-[#86efac]' : 'text-[#fda4af]'
                    }`}
                  >
                    {r.score} / 20
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    );
  }

  if (mode === 'intro') {
    const last = satScores.length
      ? `Última nota registrada: ${satScores[satScores.length - 1].score} / 20`
      : 'Aún no has rendido tu primer test semanal.';

    return (
      <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
        <p className="mb-2 text-base font-extrabold text-[#f0abfc]">
          🏆 Evaluación Semanal Oficial (Nota /20)
        </p>
        <p className="mb-3 text-sm leading-relaxed text-[#d8b4fe]">
          <strong>20 preguntas = 20 puntos</strong> · Tiempo límite: <strong>15 minutos</strong>
          <br />• 8 pts Velocidad (Sumas + Tabla 2)
          <br />• 6 pts Matemática (Signos, Fracciones, Despejar X)
          <br />• 6 pts Comunicación y Lógica
        </p>
        <p className="mb-3 text-xs text-[#a19bb5]">{last}</p>
        <button
          type="button"
          onClick={startTest}
          className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-sm font-extrabold text-white transition hover:brightness-110"
        >
          🚀 Iniciar Test Semanal (/20)
        </button>
      </div>
    );
  }

  if (mode === 'result') {
    const approved = score >= 14;
    return (
      <div className="rounded-2xl border-2 border-[#e879f9] bg-[radial-gradient(circle,#2b154a,#140e24)] p-5 text-center">
        <div className="text-4xl">{approved ? '🏆🎓' : '📊💪'}</div>
        <h3 className="font-mono-tabular mt-2 text-xl font-black text-[#f5d0fe]">
          NOTA FINAL: {score} / 20
        </h3>
        <p className="mt-1 text-sm text-[#d8b4fe]">
          {approved
            ? '¡Aprobado! Tu base semanal está sólida.'
            : 'Debes reforzar los temas marcados abajo antes de avanzar.'}
        </p>
        <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto text-left">
          {fails.length === 0 ? (
            <p className="text-center text-sm font-bold text-[#86efac]">
              ¡Puntaje perfecto! Cero errores.
            </p>
          ) : (
            fails.map((f, i) => (
              <div
                key={`${f.q}-${i}`}
                className="rounded-lg border border-[#ef4444]/40 bg-[#dc2626]/15 px-3 py-2 text-xs"
              >
                <strong>[{f.cat}]</strong> {f.q} · Pusiste:{' '}
                <span className="text-[#fca5a5]">{String(f.yours)}</span> → Correcto:{' '}
                <strong className="text-[#86efac]">{String(f.right)}</strong>
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={() => setMode('progress')}
          className="mt-4 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
        >
          Ver Historial en &quot;Ver Progreso&quot; →
        </button>
      </div>
    );
  }

  const cur = questions[idx];
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
      <div className="flex justify-between text-xs font-extrabold text-[#f0abfc] tabular-nums-ui">
        <span>
          Pregunta {idx + 1} / 20 · [{cur?.cat}]
        </span>
        <span>
          ⏱️ {mm}:{ss}
        </span>
      </div>
      <div className="my-5 text-xl font-black text-white">{cur?.q}</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {cur?.opts.map((opt, i) => (
          <button
            key={`${opt}-${i}`}
            type="button"
            onClick={() => answerQuestion(opt)}
            className="rounded-xl border border-[#4c1d95] bg-[#211a36] px-3 py-2.5 text-sm font-extrabold text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
