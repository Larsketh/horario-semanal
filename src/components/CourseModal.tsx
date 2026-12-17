import { useEffect, useRef, useState } from 'react';
import { buildCourseOptions, genCourseProblem } from '../utils/quizEngine';
import type { CourseType, StudyProgressState } from '../utils/types';

interface CourseModalProps {
  courseType: CourseType;
  progress: StudyProgressState;
  onCompleteStage: (course: CourseType, stage: 'g1' | 'g2' | 'ex') => void;
}

const COURSE_NAMES: Record<CourseType, string> = {
  sum: 'SUMAS BÁSICAS RÁPIDAS',
  t2: 'TABLA DEL 2',
  neg: 'NÚMEROS NEGATIVOS',
  mental: 'SUMA MENTAL',
};

export function CourseModal({ courseType, progress, onCompleteStage }: CourseModalProps) {
  const [tab, setTab] = useState<number>(0);
  const cur = progress[courseType];

  // Game states
  const [problem, setProblem] = useState(() => genCourseProblem(courseType));
  const [options, setOptions] = useState<number[]>(() =>
    buildCourseOptions(courseType, problem.ans),
  );
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  // Minigame 2 & Final Exam input
  const [answerInput, setAnswerInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Final exam state
  const [examQuestions, setExamQuestions] = useState<{ q: string; ans: number }[]>([]);
  const [examIdx, setExamIdx] = useState(0);
  const [examHits, setExamHits] = useState(0);
  const [examFinished, setExamFinished] = useState(false);

  useEffect(() => {
    setTab(0);
  }, [courseType]);

  // Initialize stage when switching tab
  const startTab = (targetTab: number) => {
    setTab(targetTab);
    setTimedOut(false);
    setAnswerInput('');

    if (targetTab === 1) {
      const nextP = genCourseProblem(courseType);
      setProblem(nextP);
      setOptions(buildCourseOptions(courseType, nextP.ans));
      setScore(0);
      setTimeLeft(courseType === 'mental' ? 60 : 35);
    } else if (targetTab === 2) {
      const nextP = genCourseProblem(courseType);
      setProblem(nextP);
      setScore(0);
      setTimeLeft(courseType === 'mental' ? 70 : 40);
    } else if (targetTab === 3) {
      setExamQuestions(Array.from({ length: 8 }, () => genCourseProblem(courseType)));
      setExamIdx(0);
      setExamHits(0);
      setExamFinished(false);
      setTimeLeft(courseType === 'mental' ? 120 : 50);
    }
  };

  // Timer effect for tabs 1, 2, 3
  useEffect(() => {
    if (tab < 1 || tab > 3 || timedOut || examFinished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimedOut(true);
          if (tab === 3) setExamFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [tab, timedOut, examFinished]);

  useEffect(() => {
    if ((tab === 2 || tab === 3) && !timedOut && !examFinished) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(t);
    }
  }, [tab, problem, examIdx, timedOut, examFinished]);

  const cDone = [cur.g1, cur.g2, cur.ex].filter(Boolean).length;
  const cPct = Math.round((cDone / 3) * 100);

  const handleG1Answer = (val: number) => {
    if (timedOut) return;
    if (val === problem.ans) {
      const nextScore = score + 1;
      if (nextScore >= 6) {
        onCompleteStage(courseType, 'g1');
        startTab(2);
        return;
      }
      setScore(nextScore);
    } else {
      setTimeLeft((t) => Math.max(1, t - 3));
    }
    const nextP = genCourseProblem(courseType);
    setProblem(nextP);
    setOptions(buildCourseOptions(courseType, nextP.ans));
  };

  const handleG2Submit = () => {
    if (timedOut) return;
    const val = parseInt(answerInput, 10);
    if (val === problem.ans) {
      const nextScore = score + 1;
      if (nextScore >= 5) {
        onCompleteStage(courseType, 'g2');
        startTab(3);
        return;
      }
      setScore(nextScore);
    }
    setAnswerInput('');
    setProblem(genCourseProblem(courseType));
  };

  const handleExamNext = () => {
    if (examFinished || timedOut) return;
    const val = parseInt(answerInput, 10);
    const currentQ = examQuestions[examIdx];
    const nextHits = val === currentQ?.ans ? examHits + 1 : examHits;
    const nextIdx = examIdx + 1;
    setAnswerInput('');

    if (nextIdx < examQuestions.length) {
      setExamHits(nextHits);
      setExamIdx(nextIdx);
    } else {
      setExamHits(nextHits);
      setExamFinished(true);
      if (nextHits >= 7) {
        onCompleteStage(courseType, 'ex');
        startTab(4);
      }
    }
  };

  return (
    <div>
      <div className="mb-3">
        <div className="mb-1 flex justify-between text-xs text-[#c4b5fd] tabular-nums-ui">
          <span>Progreso de esta clase</span>
          <span>{cPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full border border-[#352754] bg-[#1f1a33]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#d946ef] to-[#f0abfc] transition-all"
            style={{ width: `${cPct}%` }}
          />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5 border-b border-[#2c263d] pb-2.5">
        <button
          type="button"
          onClick={() => startTab(0)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            tab === 0
              ? 'border-[#e879f9] bg-[#7c3aed] text-white'
              : 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd] hover:border-[#a855f7]'
          }`}
        >
          1. Teoría Básica
        </button>
        <button
          type="button"
          onClick={() => startTab(1)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            tab === 1
              ? 'border-[#e879f9] bg-[#7c3aed] text-white'
              : 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd] hover:border-[#a855f7]'
          }`}
        >
          2. Minijuego 1 {cur.g1 ? '✅' : ''}
        </button>
        <button
          type="button"
          disabled={!cur.g1}
          onClick={() => cur.g1 && startTab(2)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            tab === 2
              ? 'border-[#e879f9] bg-[#7c3aed] text-white'
              : 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd]'
          } ${!cur.g1 ? 'cursor-not-allowed opacity-45' : 'hover:border-[#a855f7]'}`}
        >
          3. Minijuego 2 {cur.g2 ? '✅' : ''}
        </button>
        <button
          type="button"
          disabled={!cur.g2}
          onClick={() => cur.g2 && startTab(3)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            tab === 3
              ? 'border-[#e879f9] bg-[#7c3aed] text-white'
              : 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd]'
          } ${!cur.g2 ? 'cursor-not-allowed opacity-45' : 'hover:border-[#a855f7]'}`}
        >
          4. Examen Final {cur.ex ? '✅' : ''}
        </button>
        <button
          type="button"
          disabled={!cur.ex}
          onClick={() => cur.ex && startTab(4)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            tab === 4
              ? 'border-[#e879f9] bg-[#7c3aed] text-white'
              : 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd]'
          } ${!cur.ex ? 'cursor-not-allowed opacity-45' : 'hover:border-[#a855f7]'}`}
        >
          5. Graduación 🎓
        </button>
      </div>

      {tab === 0 && courseType === 'sum' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
          <p className="mb-1.5 font-extrabold text-[#f0abfc]">
            💡 Clase 1: Truco &quot;Completar a 10&quot; (cero contar con dedos)
          </p>
          <p className="mb-2.5 text-[#e2dff0]">
            Cuando sumes 8 o 9, róbale 1 o 2 al otro número para formar <strong>10</strong> al
            instante:
          </p>
          <div className="font-mono-tabular grid grid-cols-2 gap-1.5">
            {['9 + 6 → 10 + 5 = 15', '8 + 5 → 10 + 3 = 13', '7 + 6 → 10 + 3 = 13', '26 + 15 → 30 + 11 = 41'].map(
              (item) => (
                <div
                  key={item}
                  className="rounded-lg border border-[#352754] bg-[#1a152b] px-2.5 py-1.5 text-center font-bold text-[#f5d0fe]"
                >
                  {item}
                </div>
              ),
            )}
          </div>
          <button
            type="button"
            onClick={() => startTab(1)}
            className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
          >
            Ir al Minijuego 1 (Contrarreloj) →
          </button>
        </div>
      )}

      {tab === 0 && courseType === 't2' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
          <p className="mb-1.5 font-extrabold text-[#f0abfc]">
            💡 Clase 1: Espejo de Manos + Truco del 10
          </p>
          <p className="mb-2.5 text-[#e2dff0]">
            • <strong>Del 1 al 5:</strong> Espejo de dedos (2, 4, 6, 8, 10).
            <br />• <strong>Del 6 al 9:</strong> Siempre empieza con <strong>1</strong> → 10 + el
            doble del que sobra (ej: 2×7 → 10 + 4 = <strong>14</strong>).
          </p>
          <div className="font-mono-tabular grid grid-cols-2 gap-1.5">
            {Array.from({ length: 10 }, (_, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#352754] bg-[#1a152b] px-2.5 py-1.5 text-center font-bold text-[#f5d0fe]"
              >
                2 × {idx + 1} = {2 * (idx + 1)}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => startTab(1)}
            className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
          >
            Ir al Minijuego 1 (Contrarreloj) →
          </button>
        </div>
      )}

      {tab === 0 && courseType === 'neg' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
          <p className="mb-1.5 font-extrabold text-[#f0abfc]">
            💡 Clase 1: Plata (+) vs. Deudas (-)
          </p>
          <p className="mb-2.5 text-[#e2dff0]">
            • <strong>Signos iguales se juntan:</strong> Si debes 4 (-4) y debes 3 (-3), debes 7 (
            <strong>-7</strong>).
            <br />• <strong>Signos distintos pelean:</strong> Restas normal y gana el signo del
            número más grande.
          </p>
          <div className="font-mono-tabular grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {[
              '-4 - 3 = -7 (Dos deudas)',
              '-9 + 4 = -5 (Gana el -9)',
              '+10 - 6 = +4 (Gana el +10)',
              '-8 + 8 = 0 (Cuenta saldada)',
            ].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-[#352754] bg-[#1a152b] px-2.5 py-1.5 text-center font-bold text-[#f5d0fe]"
              >
                {item}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => startTab(1)}
            className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
          >
            Ir al Minijuego 1 (Contrarreloj) →
          </button>
        </div>
      )}

      {tab === 0 && courseType === 'mental' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
          <p className="mb-1.5 font-extrabold text-[#f0abfc]">
            💡 Regla de oro: suma de izquierda a derecha
          </p>
          <p className="mb-2.5 text-[#e2dff0]">
            Ve actualizando el total en tu mente, sin intentar recordar el número original.
          </p>
          <div className="font-mono-tabular grid grid-cols-1 gap-1.5">
            <div className="rounded-lg border border-[#352754] bg-[#1a152b] px-3 py-2 text-center font-bold text-[#f5d0fe]">
              Nivel 1 · 2 cifras: 56 + 37 → 80 → 86 → <strong>93</strong>
            </div>
            <div className="rounded-lg border border-[#352754] bg-[#1a152b] px-3 py-2 text-center font-bold text-[#f5d0fe]">
              Nivel 2 · 3 cifras: 432 + 259 → 632 → 682 → <strong>691</strong>
            </div>
            <div className="rounded-lg border border-[#352754] bg-[#1a152b] px-3 py-2 text-center font-bold text-[#f5d0fe]">
              Nivel 3 · 4 cifras: 2,450 + 1,380 → 24 + 13 cientos = 3,700 + 130 →{' '}
              <strong>3,830</strong>
            </div>
            <div className="rounded-lg border border-[#352754] bg-[#1a152b] px-3 py-2 text-center font-bold text-[#f5d0fe]">
              Nivel 4 · listas: busca parejas que sumen 10, táchalas y suma lo que sobre
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#e2dff0]">
            • <strong>2 cifras:</strong> suma las decenas, guarda ese número y súmale las unidades.
            Tip de redondeo: 79 + 16 = 80 + 16 - 1.
            <br />• <strong>3 cifras:</strong> toma el primer número completo y suma el segundo por
            partes (centenas, decenas, unidades). Tip: 895 + 437 = 900 + 437 - 5.
            <br />• <strong>4 cifras o más:</strong> agrupa en cientos, como si contaras dinero.
            <br />• <strong>Listas largas:</strong> caza las parejas que suman 10 y suma lo que
            sobre.
          </p>
          <details className="mt-3 rounded-lg border border-[#2e2447] bg-[#1a152b]/60 p-2.5 text-xs text-[#e2dff0]">
            <summary className="cursor-pointer font-extrabold text-[#f0abfc]">
              ✍️ Ejercicios de práctica (con respuestas)
            </summary>
            <p className="mt-2 leading-relaxed">
              <strong>Nivel 1:</strong> 45 + 23 = 68 | 64 + 28 = 92 | 79 + 16 = 95 | 87 + 55 = 142
              <br />
              <strong>Nivel 2:</strong> 340 + 250 = 590 | 524 + 362 = 886 | 675 + 148 = 823 | 895 +
              437 = 1,332
              <br />
              <strong>Nivel 3:</strong> 1,500 + 2,350 = 3,850 | 3,420 + 4,190 = 7,610 | 5,890 +
              2,450 = 8,340
              <br />
              <strong>Nivel 4:</strong> 7+4+3+6+9 = 29 | 15+8+5+12+7 = 47 | 24+19+16+11+25 = 95
            </p>
            <p className="mt-1 text-[#a19bb5]">
              Intenta resolver cada uno de 2 cifras en menos de 4 segundos antes de mirar las
              respuestas.
            </p>
          </details>
          <button
            type="button"
            onClick={() => startTab(1)}
            className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
          >
            Ir al Minijuego 1 (Contrarreloj) →
          </button>
        </div>
      )}

      {tab === 1 && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          {timedOut ? (
            <>
              <p className="text-base font-bold text-[#f5d0fe]">
                ⏰ ¡Tiempo! Lograste {score}/6.
              </p>
              <button
                type="button"
                onClick={() => startTab(1)}
                className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-sm font-extrabold text-white"
              >
                Reintentar Minijuego 1
              </button>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm font-extrabold text-[#f0abfc] tabular-nums-ui">
                <span>⚡ Minijuego 1: Elección Rápida</span>
                <span>
                  ⏱️ {timeLeft}s | ⭐ {score}/6
                </span>
              </div>
              <div className="font-mono-tabular my-5 text-3xl font-black text-white">
                {problem.q}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {options.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleG1Answer(val)}
                    className="font-mono-tabular rounded-xl border border-[#4c1d95] bg-[#211a36] py-3 text-lg font-extrabold text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 2 && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          {timedOut ? (
            <>
              <p className="text-base font-bold text-[#f5d0fe]">
                ⏰ Tiempo agotado ({score}/5).
              </p>
              <button
                type="button"
                onClick={() => startTab(2)}
                className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-sm font-extrabold text-white"
              >
                Reintentar Minijuego 2
              </button>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm font-extrabold text-[#f0abfc] tabular-nums-ui">
                <span>⌨️ Minijuego 2: Escribe el Resultado</span>
                <span>
                  ⏱️ {timeLeft}s | ⭐ {score}/5
                </span>
              </div>
              <div className="font-mono-tabular my-5 text-3xl font-black text-white">
                {problem.q}
              </div>
              <input
                ref={inputRef}
                type="number"
                aria-label="Respuesta numérica"
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleG2Submit();
                }}
                className="font-mono-tabular w-32 rounded-xl border-2 border-[#6d28d9] bg-[#120f1d] px-3 py-2 text-center text-xl font-extrabold text-white"
              />
              <br />
              <button
                type="button"
                onClick={handleG2Submit}
                className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-sm font-extrabold text-white"
              >
                Responder
              </button>
            </>
          )}
        </div>
      )}

      {tab === 3 && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          {examFinished ? (
            <>
              <p className="text-base font-bold text-[#f5d0fe]">
                {timedOut
                  ? `⏰ Se acabó el tiempo (${examHits}/8).`
                  : `Sacaste ${examHits}/8 (necesitas mínimo 7/8 para graduarte).`}
              </p>
              <button
                type="button"
                onClick={() => startTab(3)}
                className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-sm font-extrabold text-white"
              >
                Repetir Examen
              </button>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm font-extrabold text-[#e879f9] tabular-nums-ui">
                <span>📝 Examen Final ({examIdx + 1}/8)</span>
                <span>⏱️ {timeLeft}s</span>
              </div>
              <div className="font-mono-tabular my-5 text-3xl font-black text-white">
                {examQuestions[examIdx]?.q}
              </div>
              <input
                ref={inputRef}
                type="number"
                aria-label="Respuesta del examen final"
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleExamNext();
                }}
                className="font-mono-tabular w-32 rounded-xl border-2 border-[#6d28d9] bg-[#120f1d] px-3 py-2 text-center text-xl font-extrabold text-white"
              />
              <br />
              <button
                type="button"
                onClick={handleExamNext}
                className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-sm font-extrabold text-white"
              >
                Siguiente →
              </button>
            </>
          )}
        </div>
      )}

      {tab === 4 && (
        <div className="rounded-2xl border-2 border-[#e879f9] bg-[radial-gradient(circle,#2b154a,#140e24)] p-6 text-center">
          <div className="text-4xl">🎓🏆</div>
          <h3 className="mt-2 text-lg font-black text-[#f5d0fe]">
            ¡GRADUADO EN {COURSE_NAMES[courseType]}!
          </h3>
          <p className="mt-1 text-sm text-[#d8b4fe]">
            Superaste los 2 minijuegos contrarreloj y el examen final. Dominas esta base al 100%.
          </p>
        </div>
      )}
    </div>
  );
}
