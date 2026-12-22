import { useEffect, useRef, useState } from 'react';
import { buildTopicQuestion } from '../utils/topicEngine';
import { ALL_TEMARIO_STEPS } from '../utils/temarioSchedule';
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
  weekStep?: number;
  onApproveWeek?: (step: number) => void;
}

export function WeeklyTestModal({
  initialMode,
  satScores,
  onSaveScore,
  weekStep = 1,
  onApproveWeek,
}: WeeklyTestModalProps) {
  const [mode, setMode] = useState<'intro' | 'quiz' | 'result' | 'progress'>(
    initialMode === 'progress' ? 'progress' : 'intro',
  );
  const [questions, setQuestions] = useState<WeeklyQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fails, setFails] = useState<WeeklyFail[]>([]);
  const [timeLeft, setTimeLeft] = useState(600);
  const scoreRef = useRef(0);
  const failsRef = useRef<WeeklyFail[]>([]);
  const onSaveScoreRef = useRef(onSaveScore);
  onSaveScoreRef.current = onSaveScore;

  const stepMeta = ALL_TEMARIO_STEPS.find((s) => s.step === weekStep);
  const topicTitle = stepMeta ? `#${stepMeta.step} · ${stepMeta.title}` : `Tema #${weekStep}`;

  useEffect(() => {
    setMode(initialMode === 'progress' ? 'progress' : 'intro');
  }, [initialMode]);

  const finishTest = (finalScore: number, finalFails: WeeklyFail[]) => {
    const dateStr = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' });
    onSaveScoreRef.current({ date: dateStr, score: finalScore, fails: finalFails.map((f) => f.cat) });
    if (finalScore === 20 && onApproveWeek) {
      onApproveWeek(weekStep);
    }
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
    const qs: WeeklyQuestion[] = Array.from({ length: 20 }, (_, i) => {
      const tq = buildTopicQuestion(weekStep, i + 1);
      return {
        cat: topicTitle,
        q: tq.prompt,
        opts: tq.options.map((o) => o.value),
        ans: tq.answer,
      };
    });
    setQuestions(qs);
    setIdx(0);
    scoreRef.current = 0;
    failsRef.current = [];
    setScore(0);
    setFails([]);
    setTimeLeft(600);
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
      setIdx(nextIdx);
    }
  };

  if (mode === 'progress') {
    if (!satScores.length) {
      return (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          <p className="mb-3 text-sm text-[#d8b4fe]">
            Aún no tienes notas registradas. Rinde el <strong>Test Semanal</strong> de <strong>{topicTitle}</strong> y saca <strong>20/20</strong>.
          </p>
          <button type="button" onClick={() => setMode('intro')} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white">
            Ir al Test Semanal →
          </button>
        </div>
      );
    }
    return (
      <div className="space-y-3 rounded-xl border border-[#2e2447] bg-[#14121e] p-5">
        <h3 className="text-sm font-black uppercase text-[#f0abfc]">📊 Historial de Exámenes Semanales</h3>
        <div className="space-y-2">
          {satScores.slice().reverse().map((s, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-[#262138] bg-[#1a1626] px-3 py-2 text-xs">
              <span className="text-[#c4b5fd]">{s.date}</span>
              <span className={`font-black ${s.score === 20 ? 'text-emerald-400' : 'text-amber-300'}`}>
                {s.score} / 20 {s.score === 20 ? '🏆 APROBADO' : '❌ Falta 20/20'}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'intro') {
    const last = satScores.length
      ? `Última nota registrada: ${satScores[satScores.length - 1].score} / 20`
      : 'Aún no has rendido el examen de esta semana.';
    return (
      <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
        <span className="rounded-full border border-[#4c1d95] bg-[#1c1530] px-3 py-1 text-xs font-bold text-[#c4b5fd]">
          Examen de Aprobación Semanal
        </span>
        <p className="mt-3 text-lg font-black text-white">{topicTitle}</p>
        <p className="mt-1 text-xs text-[#d8b4fe]">
          Son <strong>20 preguntas</strong> sin ayuda. Para aprobar la semana y desbloquear el siguiente tema necesitas sacar <strong>20 / 20</strong>.
        </p>
        <p className="my-3 text-xs font-semibold text-[#a1a1aa]">{last}</p>
        <button type="button" onClick={startTest} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-sm font-extrabold text-white transition hover:brightness-110">
          🚀 Iniciar Examen (/20)
        </button>
      </div>
    );
  }

  if (mode === 'quiz') {
    const cur = questions[idx];
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');
    return (
      <div className="space-y-4 rounded-xl border border-[#2e2447] bg-[#14121e] p-5">
        <div className="flex items-center justify-between text-xs font-bold text-[#c4b5fd]">
          <span>Pregunta {idx + 1} de 20 · {topicTitle}</span>
          <span className="font-mono text-[#f0abfc]">⏱ {mins}:{secs}</span>
        </div>
        <div className="rounded-xl border border-[#262138] bg-[#1a1626] p-4 text-center text-lg font-black text-white">
          {cur?.q}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {cur?.opts.map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => answerQuestion(opt)}
              className="rounded-xl border border-[#3b285c] bg-[#1e1830] py-3 text-sm font-extrabold text-white transition hover:border-[#e879f9] hover:bg-[#7c3aed]"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const passed = score === 20;
  return (
    <div className="space-y-4 rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
      <div className={`text-3xl font-black ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>
        {score} / 20
      </div>
      <p className="text-sm font-bold text-white">
        {passed
          ? `🏆 ¡SEMANA APROBADA! Dominaste ${topicTitle} al 100%. Ya puedes avanzar a la siguiente semana.`
          : `❌ No aprobado. Necesitas 20 / 20 para pasar al siguiente tema. Repasa tus ${fails.length} error(es) y vuelve a intentarlo.`}
      </p>
      {fails.length > 0 && (
        <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-left text-xs">
          {fails.map((f, i) => (
            <div key={i} className="flex justify-between border-b border-rose-500/20 pb-1">
              <span className="text-rose-200">{f.q}</span>
              <span className="font-mono">
                <span className="text-rose-400 line-through mr-2">{f.yours}</span>
                <span className="font-bold text-emerald-300">✔ {f.right}</span>
              </span>
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={startTest} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-xs font-extrabold text-white">
        🔄 {passed ? 'Repetir examen (20/20)' : 'Reintentar hasta sacar 20/20'}
      </button>
    </div>
  );
}
