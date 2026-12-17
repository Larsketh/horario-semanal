import { useEffect, useRef, useState } from 'react';
import {
  buildRutaChoiceOptions,
  buildRutaQuestion,
  calcStars,
  computeNextReviewState,
  computeQuizScore,
  getDueTemas,
  getMasteryStatus,
  mergeSavedErrors,
} from '../utils/quizEngine';
import { RUTA_CFG, RUTA_STEPS, TEMAS_META } from '../utils/scheduleData';
import type {
  LogEntry,
  QuizQuestion,
  RutaState,
  RutaTopicProgress,
  StepKey,
  TemaId,
} from '../utils/types';

interface QuizSessionConfig {
  tema: TemaId;
  step: StepKey | 'repaso';
  label: string;
  n: number;
  mode: 'type' | 'choice';
  fb?: boolean;
  limit?: number;
  max?: number;
  min?: { acc: number; rpm: number; obj: number };
  pool?: QuizQuestion[];
  rev?: boolean;
}

interface FailedAnswer {
  q: string;
  a: number;
  h: string;
  y: string | number;
}

interface RutaModalProps {
  initialView: 'ruta' | 'repaso';
  temaId: TemaId;
  rutaState: RutaState;
  onUpdateRuta: (temaId: TemaId, next: RutaTopicProgress) => void;
  onAddLog: (entry: Omit<LogEntry, 'ts'>) => void;
}

function StarsRow({ count }: { count: number }) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ color: n <= count ? '#f0abfc' : '#3b285c' }}>
          ★
        </span>
      ))}
    </span>
  );
}

export function RutaModal({
  initialView,
  temaId,
  rutaState,
  onUpdateRuta,
  onAddLog,
}: RutaModalProps) {
  const [view, setView] = useState<'ruta' | 'intro' | 'empty-revision' | 'quiz' | 'repaso'>(
    initialView,
  );
  const [activeQuiz, setActiveQuiz] = useState<QuizSessionConfig | null>(null);

  // Intro duration timer
  const introStartRef = useRef<number>(Date.now());

  // Quiz runtime state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [choiceOpts, setChoiceOpts] = useState<number[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [errs, setErrs] = useState<FailedAnswer[]>([]);
  const [lockedFeedback, setLockedFeedback] = useState<{
    right: boolean;
    expected: number;
    hint: string;
  } | null>(null);
  const [finishedResult, setFinishedResult] = useState<{
    secs: number;
    acc: number;
    rpm: number;
    stars: number;
    score: number;
    passed: boolean;
    nextReview?: number;
    okCount: number;
    total: number;
    errs: FailedAnswer[];
  } | null>(null);
  const [typedAns, setTypedAns] = useState('');
  const [elapsedSecs, setElapsedSecs] = useState(0);

  const quizStartRef = useRef<number>(Date.now());
  const okCountRef = useRef(0);
  const errsRef = useRef<FailedAnswer[]>([]);
  const qIndexRef = useRef(0);
  const answerInputRef = useRef<HTMLInputElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const temaMeta = TEMAS_META[temaId];
  const topicProg: RutaTopicProgress = rutaState[temaId] ?? { steps: {}, errs: [] };
  const mastery = getMasteryStatus(topicProg);

  useEffect(() => {
    setView(initialView);
    setActiveQuiz(null);
    setFinishedResult(null);
  }, [initialView, temaId]);

  const startQuizSession = (cfg: QuizSessionConfig) => {
    const qs = cfg.pool
      ? cfg.pool.slice()
      : Array.from({ length: cfg.n }, () => buildRutaQuestion(cfg.tema, cfg.max));
    setActiveQuiz(cfg);
    setQuestions(qs);
    setQIndex(0);
    qIndexRef.current = 0;
    setOkCount(0);
    okCountRef.current = 0;
    setErrs([]);
    errsRef.current = [];
    setLockedFeedback(null);
    setFinishedResult(null);
    setTypedAns('');
    setElapsedSecs(0);
    quizStartRef.current = Date.now();
    if (cfg.mode === 'choice' && qs[0]) {
      setChoiceOpts(buildRutaChoiceOptions(qs[0].a));
    }
    setView('quiz');
  };

  const finishQuiz = (cfg: QuizSessionConfig, totalAnswered: number) => {
    const secs = Math.max(1, Math.round((Date.now() - quizStartRef.current) / 1000));
    const n = Math.max(1, totalAnswered);
    const finalOk = okCountRef.current;
    const finalErrs = errsRef.current;
    const acc = Math.round((finalOk / n) * 100);
    const rpm = Math.round((finalOk / (secs / 60)) * 10) / 10;

    if (cfg.fb) {
      onAddLog({ tema: cfg.tema, step: cfg.step, kind: 'intento', pass: true, secs });
      const nextProg: RutaTopicProgress = {
        ...topicProg,
        steps: { ...topicProg.steps },
        errs: topicProg.errs.slice(),
      };
      if (cfg.step === 'guiada') {
        nextProg.steps.guiada = { done: 1 };
        nextProg.errs = mergeSavedErrors(
          nextProg.errs,
          finalErrs.map((e) => ({ q: e.q, a: e.a, h: e.h })),
        );
      }
      if (cfg.step === 'revision') {
        const badSet = new Set(finalErrs.map((e) => e.q));
        nextProg.errs = nextProg.errs.filter((e) => badSet.has(e.q));
        nextProg.steps.revision = { done: 1 };
      }
      onUpdateRuta(cfg.tema, nextProg);
      setFinishedResult({
        secs,
        acc,
        rpm,
        stars: 0,
        score: 0,
        passed: true,
        okCount: finalOk,
        total: questions.length,
        errs: finalErrs,
      });
      return;
    }

    const min = cfg.min ?? { acc: 80, rpm: 6, obj: 12 };
    const stars = calcStars(acc, rpm, min);
    const passed = stars >= 3;
    const score = computeQuizScore(acc, rpm);

    onAddLog({
      tema: cfg.tema,
      step: cfg.step,
      kind: 'intento',
      pass: passed,
      secs,
      acc,
      rpm,
      stars,
    });

    const nextProg: RutaTopicProgress = {
      ...topicProg,
      steps: { ...topicProg.steps },
      errs: mergeSavedErrors(
        topicProg.errs,
        finalErrs.map((e) => ({ q: e.q, a: e.a, h: e.h })),
      ),
    };

    if (cfg.rev) {
      const reviewState = computeNextReviewState(nextProg.revIdx, passed);
      nextProg.revIdx = reviewState.revIdx;
      nextProg.nextReview = reviewState.nextReview;
      nextProg.lastStars = stars;
    } else {
      const stepKey = cfg.step as StepKey;
      const prevStep = nextProg.steps[stepKey] || {};
      nextProg.steps[stepKey] = {
        stars: Math.max(prevStep.stars || 0, stars),
        done: passed || prevStep.done,
      };
      if (cfg.step === 'test' && passed) {
        const reviewState = computeNextReviewState(undefined, false);
        nextProg.passedAt = nextProg.passedAt || Date.now();
        nextProg.revIdx = 0;
        nextProg.nextReview = reviewState.nextReview;
        nextProg.lastStars = stars;
      }
    }

    onUpdateRuta(cfg.tema, nextProg);
    setFinishedResult({
      secs,
      acc,
      rpm,
      stars,
      score,
      passed,
      nextReview: nextProg.nextReview,
      okCount: finalOk,
      total: n,
      errs: finalErrs,
    });
  };

  useEffect(() => {
    if (view !== 'quiz' || !activeQuiz || finishedResult) return;
    const id = window.setInterval(() => {
      const el = Math.round((Date.now() - quizStartRef.current) / 1000);
      setElapsedSecs(el);
      if (activeQuiz.limit && el >= activeQuiz.limit) {
        window.clearInterval(id);
        finishQuiz(activeQuiz, qIndexRef.current);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [view, activeQuiz, finishedResult]);

  useEffect(() => {
    if (view === 'quiz' && activeQuiz?.mode === 'type' && !lockedFeedback && !finishedResult) {
      const t = window.setTimeout(() => answerInputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
    if (lockedFeedback) {
      const t = window.setTimeout(() => nextBtnRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [view, qIndex, lockedFeedback, finishedResult, activeQuiz?.mode]);

  const handleOpenStep = (stepKey: StepKey) => {
    if (stepKey === 'intro') {
      introStartRef.current = Date.now();
      setView('intro');
      return;
    }
    if (stepKey === 'guiada') {
      startQuizSession({
        tema: temaId,
        step: 'guiada',
        label: 'Práctica guiada',
        n: 8,
        mode: 'type',
        fb: true,
      });
      return;
    }
    if (stepKey === 'revision') {
      if (!topicProg.errs.length) {
        setView('empty-revision');
      } else {
        startQuizSession({
          tema: temaId,
          step: 'revision',
          label: 'Revisión de errores',
          n: Math.min(10, topicProg.errs.length),
          pool: topicProg.errs.slice(0, 10),
          mode: 'type',
          fb: true,
        });
      }
      return;
    }
    const cfg = RUTA_CFG[stepKey];
    startQuizSession({
      tema: temaId,
      step: stepKey,
      ...cfg,
    });
  };

  const advanceQuestion = () => {
    if (!activeQuiz) return;
    const nextIdx = qIndex + 1;
    setLockedFeedback(null);
    setTypedAns('');
    if (nextIdx >= questions.length) {
      finishQuiz(activeQuiz, questions.length);
    } else {
      qIndexRef.current = nextIdx;
      setQIndex(nextIdx);
      if (activeQuiz.mode === 'choice' && questions[nextIdx]) {
        setChoiceOpts(buildRutaChoiceOptions(questions[nextIdx].a));
      }
    }
  };

  const submitAnswer = (numericVal: number) => {
    if (!activeQuiz || lockedFeedback || finishedResult) return;
    const currentQ = questions[qIndex];
    const right = numericVal === currentQ.a;
    if (right) {
      okCountRef.current += 1;
      setOkCount(okCountRef.current);
    } else {
      const nextErrs = [
        ...errsRef.current,
        {
          q: currentQ.q,
          a: currentQ.a,
          h: currentQ.h,
          y: Number.isNaN(numericVal) ? '-' : numericVal,
        },
      ];
      errsRef.current = nextErrs;
      setErrs(nextErrs);
    }

    if (activeQuiz.fb) {
      setLockedFeedback({
        right,
        expected: currentQ.a,
        hint: currentQ.h,
      });
    } else {
      advanceQuestion();
    }
  };

  if (view === 'repaso') {
    const dueIds = getDueTemas(rutaState);
    if (!dueIds.length) {
      return (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          <p className="font-extrabold text-[#86efac]">✔ No tienes repasos pendientes hoy</p>
        </div>
      );
    }
    return (
      <div>
        <p className="mb-3 text-xs text-[#a19bb5]">
          Mini-test de 6 preguntas por tema. Con 5 aciertos pasas y el próximo repaso se aleja.
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {dueIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                startQuizSession({
                  tema: id,
                  step: 'repaso',
                  label: 'Repaso',
                  n: 6,
                  mode: 'type',
                  min: { acc: 83, rpm: 3, obj: 10 },
                  rev: true,
                })
              }
              className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-4 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
            >
              <div className="font-extrabold text-[#f5d0fe]">
                {TEMAS_META[id].emoji} {TEMAS_META[id].name}
              </div>
              <div className="mt-1 text-xs text-[#a19bb5]">{TEMAS_META[id].curso}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'intro') {
    return (
      <div>
        <button
          type="button"
          onClick={() => setView('ruta')}
          className="mb-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-3.5 py-2 text-xs font-extrabold text-white"
        >
          ← Ruta
        </button>
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
          <p className="mb-1.5 font-extrabold text-[#f0abfc]">
            💡 Tres trucos y ya sabes tres tablas
          </p>
          <p className="mb-3 leading-relaxed text-[#e2dff0]">
            • <strong>Tabla del 10:</strong> agrega un cero (10 × 7 = 70).
            <br />• <strong>Tabla del 2:</strong> es el doble (2 × 7 = 7 + 7 = 14).
            <br />• <strong>Tabla del 5:</strong> es la mitad de la del 10 (5 × 8 = 80 ÷ 2 = 40).
            Con un número par termina en 0 y con uno impar termina en 5.
            <br />• <strong>El orden no importa:</strong> 5 × 3 = 3 × 5, así solo aprendes la mitad.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[2, 5, 10].map((t) => (
              <div key={t}>
                <p className="mb-1.5 text-xs font-extrabold text-[#f0abfc]">Tabla del {t}</p>
                <div className="font-mono-tabular space-y-1">
                  {Array.from({ length: 10 }, (_, idx) => (
                    <div
                      key={idx}
                      className="rounded-md border border-[#352754] bg-[#1a152b] px-2 py-1 text-center text-xs font-bold text-[#f5d0fe]"
                    >
                      {t} × {idx + 1} = {t * (idx + 1)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const secs = Math.min(600, Math.round((Date.now() - introStartRef.current) / 1000));
              onAddLog({ tema: temaId, step: 'intro', kind: 'teoria', secs });
              onUpdateRuta(temaId, {
                ...topicProg,
                steps: { ...topicProg.steps, intro: { done: 1 } },
              });
              setView('ruta');
            }}
            className="mt-4 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2.5 text-xs font-extrabold text-white transition hover:brightness-110"
          >
            Entendí, ir a la práctica →
          </button>
        </div>
      </div>
    );
  }

  if (view === 'empty-revision') {
    return (
      <div>
        <button
          type="button"
          onClick={() => setView('ruta')}
          className="mb-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-3.5 py-2 text-xs font-extrabold text-white"
        >
          ← Ruta
        </button>
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          <p className="font-extrabold text-[#86efac]">✔ No tienes errores guardados</p>
          <p className="mt-1 text-xs text-[#a19bb5]">
            Aquí aparecerán los ejercicios que falles en las prácticas y en el test.
          </p>
          <button
            type="button"
            onClick={() => {
              onUpdateRuta(temaId, {
                ...topicProg,
                steps: { ...topicProg.steps, revision: { done: 1 } },
              });
              setView('ruta');
            }}
            className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
          >
            Continuar →
          </button>
        </div>
      </div>
    );
  }

  if (view === 'quiz' && activeQuiz) {
    if (finishedResult) {
      if (activeQuiz.fb) {
        return (
          <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
            <div className="text-3xl">🧭</div>
            <p className="mt-2 font-extrabold text-[#f5d0fe]">
              {finishedResult.okCount} de {finishedResult.total} correctas
            </p>
            <p className="mt-1 text-xs text-[#a19bb5]">
              {finishedResult.errs.length
                ? 'Lo que fallaste se guarda para la revisión.'
                : 'Sin errores. Sigue con la práctica con tiempo.'}
            </p>
            <button
              type="button"
              onClick={() => setView('ruta')}
              className="mt-4 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
            >
              Volver a la ruta →
            </button>
          </div>
        );
      }

      const m = activeQuiz.min ?? { acc: 80, rpm: 6, obj: 12 };
      const msg = finishedResult.passed
        ? finishedResult.stars === 5
          ? '¡Dominado! 🎉'
          : 'Buen trabajo. Sigue mejorando para llegar a 5 estrellas.'
        : 'Casi. Revisa tus errores y vuelve a intentarlo.';

      return (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
          <div className="text-3xl tracking-[4px]">
            <StarsRow count={finishedResult.stars} />
          </div>
          <div className="mt-1 text-xs text-[#a19bb5]">Puntaje</div>
          <div className="font-mono-tabular text-4xl font-black text-white">
            {finishedResult.score}
          </div>
          <p className="mt-1 mb-4 text-sm text-[#d8b4fe]">{msg}</p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { label: 'Duración', val: finishedResult.secs, unit: 'seg', ok: true },
              {
                label: 'Velocidad',
                val: finishedResult.rpm,
                unit: 'resp/min',
                ok: finishedResult.rpm >= m.rpm,
              },
              {
                label: 'Precisión',
                val: finishedResult.acc,
                unit: '%',
                ok: finishedResult.acc >= m.acc,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#3b285c] bg-[#1a152b] p-3 text-left"
              >
                <div className="flex justify-between text-xs text-[#a19bb5]">
                  <span>{item.label}</span>
                  {item.ok && <span className="text-[#86efac]">✔</span>}
                </div>
                <div className="font-mono-tabular mt-1 text-right text-2xl font-black text-white">
                  {item.val}{' '}
                  <span className="text-xs font-semibold text-[#a19bb5]">{item.unit}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-3 text-xs text-[#a19bb5] tabular-nums-ui">
            {finishedResult.acc}% precisión real | {m.acc}% requerida | {m.rpm} resp/min
            requeridas | {m.obj} resp/min objetivo
          </p>

          {(activeQuiz.rev || (activeQuiz.step === 'test' && finishedResult.passed)) &&
            finishedResult.nextReview && (
              <p className="mt-2 text-xs text-[#c4b5fd]">
                🔁 Próximo repaso:{' '}
                {new Date(finishedResult.nextReview).toLocaleDateString('es-PE', {
                  day: '2-digit',
                  month: '2-digit',
                })}
              </p>
            )}

          {finishedResult.errs.length > 0 && (
            <div className="mt-3 max-h-40 space-y-1.5 overflow-y-auto text-left">
              {finishedResult.errs.slice(0, 8).map((e, i) => (
                <div
                  key={`${e.q}-${i}`}
                  className="rounded-lg border border-[#ef4444]/40 bg-[#dc2626]/15 px-3 py-2 text-xs"
                >
                  {e.q} → tu respuesta: <span className="text-[#fca5a5]">{e.y}</span> · correcta:{' '}
                  <strong className="text-[#86efac]">{e.a}</strong>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => startQuizSession(activeQuiz)}
              className="rounded-xl border border-[#4c1d95] bg-[#261c3d] px-4 py-2 text-xs font-extrabold text-[#f5d0fe] hover:bg-[#3b285c]"
            >
              ↻ Intentar de nuevo
            </button>
            <button
              type="button"
              onClick={() => setView(activeQuiz.rev ? 'repaso' : 'ruta')}
              className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
            >
              {activeQuiz.rev
                ? 'Volver'
                : finishedResult.passed
                  ? 'Siguiente →'
                  : 'Volver a la ruta'}
            </button>
          </div>
        </div>
      );
    }

    const curQ = questions[qIndex];
    const displaySecs = activeQuiz.limit
      ? Math.max(0, activeQuiz.limit - elapsedSecs)
      : elapsedSecs;
    const mm = String(Math.floor(displaySecs / 60)).padStart(2, '0');
    const ss = String(displaySecs % 60).padStart(2, '0');

    return (
      <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
        <div className="flex justify-between text-xs font-extrabold text-[#f0abfc] tabular-nums-ui">
          <span>
            {activeQuiz.label} · {qIndex + 1}/{questions.length}
          </span>
          <span>
            ⏱️ {mm}:{ss}
          </span>
        </div>

        <div className="font-mono-tabular my-5 text-3xl font-black text-white">{curQ?.q}</div>

        {activeQuiz.mode === 'choice' ? (
          <div className="grid grid-cols-2 gap-2.5">
            {choiceOpts.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => submitAnswer(val)}
                className="font-mono-tabular rounded-xl border border-[#4c1d95] bg-[#211a36] py-3 text-lg font-extrabold text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
              >
                {val}
              </button>
            ))}
          </div>
        ) : (
          <div>
            <input
              ref={answerInputRef}
              type="number"
              aria-label="Respuesta"
              disabled={Boolean(lockedFeedback)}
              value={typedAns}
              onChange={(e) => setTypedAns(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !lockedFeedback) {
                  submitAnswer(parseInt(typedAns, 10));
                }
              }}
              className="font-mono-tabular w-32 rounded-xl border-2 border-[#6d28d9] bg-[#120f1d] px-3 py-2 text-center text-xl font-extrabold text-white disabled:opacity-60"
            />
            <br />
            {!lockedFeedback && (
              <button
                type="button"
                onClick={() => submitAnswer(parseInt(typedAns, 10))}
                className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-5 py-2.5 text-sm font-extrabold text-white"
              >
                Responder
              </button>
            )}
          </div>
        )}

        {lockedFeedback && (
          <div className="mt-4">
            <p
              className={`text-sm font-extrabold ${
                lockedFeedback.right ? 'text-[#86efac]' : 'text-[#fda4af]'
              }`}
            >
              {lockedFeedback.right ? '✔ Correcto' : `✘ Era ${lockedFeedback.expected}`}
            </p>
            {!lockedFeedback.right && lockedFeedback.hint && (
              <p className="mt-1 text-xs text-[#a19bb5]">💡 {lockedFeedback.hint}</p>
            )}
            <button
              ref={nextBtnRef}
              type="button"
              onClick={advanceQuestion}
              className="mt-3 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
            >
              Siguiente →
            </button>
          </div>
        )}
      </div>
    );
  }

  // Default: 6-step mastery route grid
  const nextReviewText =
    topicProg.passedAt && topicProg.nextReview
      ? ` · Próximo repaso: ${new Date(topicProg.nextReview).toLocaleDateString('es-PE', {
          day: '2-digit',
          month: '2-digit',
        })}`
      : '';

  return (
    <div>
      <p className="mb-3 text-xs text-[#a19bb5]">
        {temaMeta.curso} · Dominio:{' '}
        <strong style={{ color: mastery.color }}>{mastery.label}</strong>
        {nextReviewText} · Errores guardados: {topicProg.errs.length}
      </p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {RUTA_STEPS.map((step, idx) => {
          const stResult = topicProg.steps[step.key];
          const prevStepKey = idx > 0 ? RUTA_STEPS[idx - 1].key : null;
          const locked = Boolean(prevStepKey && !topicProg.steps[prevStepKey]);

          return (
            <button
              key={step.key}
              type="button"
              disabled={locked}
              onClick={() => !locked && handleOpenStep(step.key)}
              className={`flex flex-col items-center justify-between rounded-xl border p-3.5 text-center transition ${
                locked
                  ? 'cursor-not-allowed border-[#2c263d] bg-[#1a152b]/50 opacity-45'
                  : 'border-[#a855f7] bg-[#7c3aed]/20 hover:border-[#f0abfc] hover:bg-[#a855f7]/35'
              }`}
            >
              <div className="text-xs text-[#a19bb5]">{idx + 1}</div>
              <div className="my-1 text-2xl">{step.emoji}</div>
              <div className="text-xs font-extrabold text-[#f5d0fe]">{step.label}</div>
              <div className="mt-2 min-h-[20px] text-sm">
                {stResult ? (
                  stResult.stars != null ? (
                    <StarsRow count={stResult.stars} />
                  ) : (
                    <span className="text-[#86efac]">✔</span>
                  )
                ) : locked ? (
                  '🔒'
                ) : (
                  ''
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
