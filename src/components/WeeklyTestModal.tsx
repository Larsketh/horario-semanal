import { useEffect, useRef, useState } from 'react';
import { buildTopicQuiz } from '../utils/topicEngine';
import { getStepsForWeek, getTemarioStepByNumber } from '../utils/temarioSchedule';
import type { SatScoreRecord, WeeklyQuestion } from '../utils/types';

interface WeeklyFail { cat: string; q: string; yours: string | number; right: string | number; }

interface WeeklyTestModalProps {
  initialMode: 'test' | 'progress';
  satScores: SatScoreRecord[];
  onSaveScore: (record: SatScoreRecord) => void;
  weekIdx?: number;
  weekStep?: number;
  onApproveWeek?: (steps: number[]) => void;
  readOnly?: boolean;
}

export function WeeklyTestModal({ initialMode, satScores, onSaveScore, weekIdx = 0, onApproveWeek, readOnly = false }: WeeklyTestModalProps) {
  const [mode, setMode] = useState<'intro' | 'quiz' | 'result' | 'progress'>(initialMode === 'progress' ? 'progress' : 'intro');
  const [questions, setQuestions] = useState<WeeklyQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fails, setFails] = useState<WeeklyFail[]>([]);
  const [timeLeft, setTimeLeft] = useState(900);
  const scoreRef = useRef(0);
  const failsRef = useRef<WeeklyFail[]>([]);
  const onSaveScoreRef = useRef(onSaveScore);
  onSaveScoreRef.current = onSaveScore;

  const weekSteps = getStepsForWeek(weekIdx);
  const firstStep = weekSteps[0]?.step ?? 1;
  const lastStep = weekSteps[weekSteps.length - 1]?.step ?? firstStep;
  const weekLabel = `Semana ${weekIdx + 1} · Temas #${firstStep}–#${lastStep} (${weekSteps.length} temas)`;

  useEffect(() => { setMode(initialMode === 'progress' ? 'progress' : 'intro'); }, [initialMode]);

  const finishTest = (finalScore: number, finalFails: WeeklyFail[]) => {
    const dateStr = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' });
    onSaveScoreRef.current({ date: dateStr, score: finalScore, fails: finalFails.map((f) => f.cat) });
    if (finalScore === 20 && onApproveWeek) onApproveWeek(weekSteps.map((s) => s.step));
    setScore(finalScore); setFails(finalFails); setMode('result');
  };
  useEffect(() => {
    if (mode !== 'quiz') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { window.clearInterval(id); finishTest(scoreRef.current, failsRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const startTest = () => {
    if (readOnly) return;
    const pool: WeeklyQuestion[] = [];
    const mainCount = weekIdx > 0 ? 16 : 20;
    const perStep = Math.max(2, Math.ceil(mainCount / Math.max(1, weekSteps.length)));
    for (const st of weekSteps) {
      for (const q of buildTopicQuiz(st.step, perStep)) {
        pool.push({ cat: `#${st.step} ${st.title}`, q: q.q, opts: q.opts, ans: q.ans });
      }
    }
    const trimmedMain = pool.slice(0, mainCount);
    const spacedPool: WeeklyQuestion[] = [];
    if (weekIdx > 0 && firstStep > 1) {
      for (const lag of [2, 7, 14, 28]) {
        const pastNum = Math.max(1, firstStep - lag);
        const pastMeta = getTemarioStepByNumber(pastNum);
        const pq = buildTopicQuiz(pastNum, 1)[0];
        if (pq) spacedPool.push({ cat: `🔁 Repaso #${pastNum} ${pastMeta?.title ?? ''}`, q: pq.q, opts: pq.opts, ans: pq.ans });
      }
    }
    while (trimmedMain.length + spacedPool.length < 20) {
      const extraSt = weekSteps[(trimmedMain.length + spacedPool.length) % weekSteps.length];
      const eq = buildTopicQuiz(extraSt.step, 1)[0];
      if (eq) trimmedMain.push({ cat: `#${extraSt.step} ${extraSt.title}`, q: eq.q, opts: eq.opts, ans: eq.ans });
      else break;
    }
    const finalQs = [...trimmedMain, ...spacedPool].slice(0, 20);
    for (let i = finalQs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [finalQs[i], finalQs[j]] = [finalQs[j], finalQs[i]];
    }
    setQuestions(finalQs); setIdx(0); scoreRef.current = 0; failsRef.current = [];
    setScore(0); setFails([]); setTimeLeft(900); setMode('quiz');
  };

  const answerQuestion = (val: string | number) => {
    const cur = questions[idx];
    const isRight = String(val) === String(cur.ans);
    const nextScore = isRight ? scoreRef.current + 1 : scoreRef.current;
    const nextFails = isRight ? failsRef.current : [...failsRef.current, { cat: cur.cat, q: cur.q, yours: val, right: cur.ans }];
    scoreRef.current = nextScore; failsRef.current = nextFails;
    if (idx + 1 >= questions.length) finishTest(nextScore, nextFails);
    else setIdx(idx + 1);
  };

  if (mode === 'progress') {
    if (!satScores.length) {
      return (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          <p className="mb-3 text-sm text-[#d8b4fe]">Aún no tienes notas registradas. Rinde el <strong>Test Semanal (≤2% fallo)</strong> de <strong>{weekLabel}</strong> y saca <strong>20/20</strong>.</p>
          <button type="button" onClick={() => setMode('intro')} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white">Ir al Test Semanal →</button>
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
              <span className={`font-black ${s.score === 20 ? 'text-emerald-400' : 'text-amber-300'}`}>{s.score} / 20 {s.score === 20 ? '🏆 APROBADO' : '❌ Falta 20/20'}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'intro') {
    const last = satScores.length ? `Última nota registrada: ${satScores[satScores.length - 1].score} / 20` : 'Aún no has rendido el examen de esta semana.';
    return (
      <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
        <span className="rounded-full border border-[#4c1d95] bg-[#1c1530] px-3 py-1 text-xs font-bold text-[#c4b5fd]">Plan Científico 1 Año · Umbral ≤2% Fallo</span>
        <p className="mt-3 text-lg font-black text-white">{weekLabel}</p>
        <p className="mt-1 text-xs text-[#d8b4fe]">Son <strong>20 preguntas</strong> mezcladas (16 de los temas de esta semana + <strong>4 de repaso espaciado</strong>). Necesitas <strong>20 / 20</strong> para aprobar los {weekSteps.length} temas de golpe.</p>
        <p className="my-3 text-xs font-semibold text-[#a1a1aa]">{last}</p>
        <button type="button" disabled={readOnly} onClick={startTest} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-sm font-extrabold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45">{readOnly ? "🔒 Aprueba primero las semanas anteriores (20/20)" : "🚀 Iniciar Examen 20/20 (15 min)"}</button>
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
          <span>Pregunta {idx + 1} de 20 · {cur?.cat}</span>
          <span className="font-mono text-[#f0abfc]">⏱ {mins}:{secs}</span>
        </div>
        <div className="rounded-xl border border-[#262138] bg-[#1a1626] p-4 text-center text-lg font-black text-white">{cur?.q}</div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {cur?.opts.map((opt, i) => (
            <button key={i} type="button" onClick={() => answerQuestion(opt)} className="rounded-xl border border-[#3b285c] bg-[#1e1830] px-3 py-3 text-sm font-extrabold text-white transition hover:border-[#e879f9] hover:bg-[#7c3aed]">{opt}</button>
          ))}
        </div>
      </div>
    );
  }

  const passed = score === 20;
  return (
    <div className="space-y-4 rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
      <div className={`text-3xl font-black ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>{score} / 20</div>
      <p className="text-sm font-bold text-white">{passed ? `🏆 ¡SEMANA ${weekIdx + 1} CERTIFICADA! Aprobaste los ${weekSteps.length} temas (#${firstStep}–#${lastStep}) con 0% error.` : `❌ No aprobado. Necesitas 20 / 20 para certificar la semana. Repasa tus ${fails.length} error(es) y vuelve a intentarlo.`}</p>
      {fails.length > 0 && (
        <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-left text-xs">
          {fails.map((f, i) => (
            <div key={i} className="flex flex-wrap justify-between gap-2 border-b border-rose-500/20 pb-1">
              <span className="text-rose-200"><strong className="text-rose-300">[{f.cat}]</strong> {f.q}</span>
              <span className="font-mono"><span className="mr-2 text-rose-400 line-through">{f.yours}</span><span className="font-bold text-emerald-300">✔ {f.right}</span></span>
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={startTest} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-xs font-extrabold text-white">🔄 {passed ? 'Repetir examen (20/20)' : 'Reintentar hasta sacar 20/20'}</button>
    </div>
  );
}



