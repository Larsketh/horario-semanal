import { TheoryCanvasViewer } from './TheoryCanvasViewer';
import { AVAILABLE_PDF_STEPS } from '../utils/pdfManifest';
import { getVisualDiagramForStep } from '../utils/visualScienceHelper';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import { TEMARIO_DATA } from '../utils/scheduleData';
import {
  getLinkedInteractiveForStep,
  getNextPendingStepAfter,
  getTemarioStepByNumber,
} from '../utils/temarioSchedule';
import {
  buildTopicQuiz,
  calcTopicStars,
  computeTopicNextReview,
  generateTopicQuestion,
  getTopicLesson,
  getTopicMasteryStatus,
  mergeTopicSavedErrors,
} from '../utils/topicEngine';
import type {
  LinkedInteractive,
  LogEntry,
  ResolvedScheduleSlot,
  SchedulePinMap,
  TemarioFlatStep,
  TopicQuestion,
  TopicSavedError,
  TopicStepProgress,
  TopicStudyState,
} from '../utils/types';

type StudioTab = 'estudiar' | 'practicar' | 'minijuegos' | 'repasar';

interface TopicStudioModalProps {
  step: number;
  slotContext?: {
    dayName: string;
    timeLabel: string;
    slot: ResolvedScheduleSlot;
  };
  initialTab?: StudioTab;
  temarioMap: Record<string, number>;
  topicStudyState: TopicStudyState;
  pinMap: SchedulePinMap;
  onSelectStep: (nextStep: number) => void;
  onToggleTemario: (key: string, forceValue?: boolean) => void;
  onUpdateTopicProgress: (step: number, next: TopicStepProgress) => void;
  onPinSlot: (slotKey: string, step: number) => void;
  onUnpinSlot: (slotKey: string) => void;
  onAddLog: (entry: Omit<LogEntry, 'ts'>) => void;
  onOpenClassicInteractive?: (linked: LinkedInteractive) => void;
}

interface PracticeFail {
  q: string;
  ans: string;
  yours: string;
  hint: string;
  opts: string[];
  inputType: 'number' | 'choice';
}

function StarsRow({ count }: { count: number }) {
  return (
    <span aria-label={`${count} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ color: n <= count ? '#f0abfc' : '#3b285c' }}>
          ★
        </span>
      ))}
    </span>
  );
}

export function TopicStudioModal({
  step,
  slotContext,
  initialTab = 'estudiar',
  temarioMap,
  topicStudyState,
  pinMap,
  onSelectStep,
  onToggleTemario,
  onUpdateTopicProgress,
  onPinSlot,
  onUnpinSlot,
  onAddLog,
  onOpenClassicInteractive,
}: TopicStudioModalProps) {
  const stepMeta = useMemo(() => getTemarioStepByNumber(step), [step]);
  const lesson = useMemo(() => getTopicLesson(step), [step]);
  const linkedClassic = useMemo(() => getLinkedInteractiveForStep(step), [step]);
  const stepKey = `step_${step}`;
  const isMastered = Boolean(temarioMap[stepKey]);
  const prog: TopicStepProgress = topicStudyState[stepKey] ?? { errs: [] };
  const mastery = getTopicMasteryStatus(prog, isMastered);

  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerStageId, setPickerStageId] = useState<string>(
    () => stepMeta?.stageId ?? TEMARIO_DATA[0].id,
  );
  const [pickerStepNum, setPickerStepNum] = useState<number>(step);

  // Block 45:00 study timer
  const [blockSecsLeft, setBlockSecsLeft] = useState(45 * 60);
  const [blockRunning, setBlockRunning] = useState(true);

  // Study theory read-time tracking
  const studyStartRef = useRef<number>(Date.now());
  const [studySavedMsg, setStudySavedMsg] = useState<string | null>(null);

  // Practicar state
  const [pracQuestions, setPracQuestions] = useState<TopicQuestion[]>([]);
  const [pracIdx, setPracIdx] = useState(0);
  const [pracHits, setPracHits] = useState(0);
  const [pracFails, setPracFails] = useState<PracticeFail[]>([]);
  const [pracFeedback, setPracFeedback] = useState<{
    right: boolean;
    expected: string;
    hint: string;
  } | null>(null);
  const [pracDone, setPracDone] = useState(false);
  const pracStartRef = useRef<number>(Date.now());

  // Minijuegos state
  const [gameMode, setGameMode] = useState<'menu' | 'g1' | 'g2'>('menu');
  const [gameQ, setGameQ] = useState<TopicQuestion | null>(null);
  const [gameHits, setGameHits] = useState(0);
  const [gameStreak, setGameStreak] = useState(0);
  const [gameTimeLeft, setGameTimeLeft] = useState(40);
  const [gameTyped, setGameTyped] = useState('');
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [gameFeedback, setGameFeedback] = useState<string | null>(null);
  const gameStartRef = useRef<number>(Date.now());
  const gameHitsRef = useRef(0);
  const gameStreakRef = useRef(0);
  const gameTypedRef = useRef<HTMLInputElement>(null);

  // Repasar & Test state
  const [repMode, setRepMode] = useState<'hub' | 'errors' | 'test'>('hub');
  const [repQuestions, setRepQuestions] = useState<TopicQuestion[]>([]);
  const [repIdx, setRepIdx] = useState(0);
  const [repHits, setRepHits] = useState(0);
  const [repFails, setRepFails] = useState<PracticeFail[]>([]);
  const [repFeedback, setRepFeedback] = useState<{
    right: boolean;
    expected: string;
    hint: string;
  } | null>(null);
  const [repResult, setRepResult] = useState<{
    kind: 'errors' | 'test';
    hits: number;
    total: number;
    secs: number;
    acc: number;
    rpm: number;
    stars: number;
    passed: boolean;
    nextReview?: number;
    fails: PracticeFail[];
  } | null>(null);
  const repStartRef = useRef<number>(Date.now());

  // Reset interactive subviews whenever step changes
  useEffect(() => {
    setTab(initialTab);
    setBlockSecsLeft(45 * 60); setBlockRunning(true); setShowPicker(false);
    setPickerStageId(stepMeta?.stageId ?? TEMARIO_DATA[0].id);
    setPickerStepNum(step);
    studyStartRef.current = Date.now();
    setStudySavedMsg(null);

    // Prepare fresh guided practice
    setPracQuestions(buildTopicQuiz(step, 6));
    setPracIdx(0);
    setPracHits(0);
    setPracFails([]);
    setPracFeedback(null);
    setPracDone(false);
    pracStartRef.current = Date.now();

    // Reset minigames & repaso
    setGameMode('menu');
    setGameStatus('playing');
    setGameFeedback(null);
    setRepMode('hub');
    setRepResult(null);
    setRepFeedback(null);
  }, [step, initialTab, stepMeta?.stageId]);

  // 45:00 block timer effect
  useEffect(() => {
    if (!blockRunning) return;
    const id = window.setInterval(() => {
      setBlockSecsLeft((prev) => {
        if (prev <= 1) {
          setTab('estudiar');
          setPracQuestions(buildTopicQuiz(step, 6));
          setPracIdx(0);
          setPracHits(0);
          setPracFails([]);
          setPracDone(false);
          setGameMode('menu');
          setRepMode('hub');
          setStudySavedMsg('⏰ Tiempo terminado: la sesión se reinició desde el inicio.');
          return 45 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [blockRunning, step]);

  // Minigame countdown timer effect
  useEffect(() => {
    if (tab !== 'minijuegos' || (gameMode !== 'g1' && gameMode !== 'g2') || gameStatus !== 'playing') {
      return;
    }
    const id = window.setInterval(() => {
      setGameTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setGameStatus('lost');
          const secs = Math.max(1, Math.round((Date.now() - gameStartRef.current) / 1000));
          onAddLog({
            tema: stepKey,
            step: gameMode === 'g1' ? 'juego1' : 'juego2',
            kind: 'intento',
            pass: false,
            secs,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [tab, gameMode, gameStatus, stepKey, onAddLog]);

  useEffect(() => {
    if (tab === 'minijuegos' && gameMode === 'g2' && gameStatus === 'playing' && gameQ?.inputType === 'number') {
      const t = window.setTimeout(() => gameTypedRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [tab, gameMode, gameStatus, gameQ]);

  const stageCourses = useMemo(
    () => TEMARIO_DATA.find((c) => c.id === pickerStageId) ?? TEMARIO_DATA[0],
    [pickerStageId],
  );
  const stageSteps = useMemo(
    () => stageCourses.sections.flatMap((s) => s.items),
    [stageCourses],
  );

  const isPinnedSlot = Boolean(
    slotContext &&
      (slotContext.slot.mode === 'manual' || Boolean(pinMap[slotContext.slot.pinKey])),
  );
  const nextPendingStep: TemarioFlatStep | null = useMemo(
    () =>
      getNextPendingStepAfter(
        step,
        slotContext?.slot.track ?? (step >= 280 ? 'humanities' : 'stem'),
        temarioMap,
      ),
    [step, slotContext?.slot.track, temarioMap],
  );

  // Handlers
  const handleMarkTheoryRead = () => {
    const secs = Math.max(15, Math.min(900, Math.round((Date.now() - studyStartRef.current) / 1000)));
    onAddLog({ tema: stepKey, step: 'estudio', kind: 'teoria', secs });
    onUpdateTopicProgress(step, { ...prog, studied: true });
    setStudySavedMsg('Teoría registrada en tu tiempo de estudio.');
  };

  const handleRestartPractice = () => {
    setPracQuestions(buildTopicQuiz(step, 6));
    setPracIdx(0);
    setPracHits(0);
    setPracFails([]);
    setPracFeedback(null);
    setPracDone(false);
    pracStartRef.current = Date.now();
  };

  const handleAnswerPractice = (choice: string) => {
    if (pracDone) return;
    const cur = pracQuestions[pracIdx];
    const right = choice.trim().toLowerCase() === cur.ans.trim().toLowerCase();
    const nextHits = right ? pracHits + 1 : pracHits;
    const nextFails = right
      ? pracFails
      : [...pracFails, { q: cur.q, ans: cur.ans, yours: choice || '—', hint: cur.hint, opts: cur.opts, inputType: cur.inputType }];

    if (right) setPracHits(nextHits);
    else setPracFails(nextFails);

    const nextIdx = pracIdx + 1;
    if (nextIdx >= pracQuestions.length) {
      const secs = Math.max(1, Math.round((Date.now() - pracStartRef.current) / 1000));
      const acc = Math.round((nextHits / Math.max(1, pracQuestions.length)) * 100);
      onAddLog({ tema: stepKey, step: 'practica', kind: 'intento', pass: true, secs, acc });
      onUpdateTopicProgress(step, {
        ...prog,
        practiced: true,
        errs: mergeTopicSavedErrors(prog.errs, nextFails.map((x) => ({ q: x.q, opts: x.opts, ans: x.ans, hint: x.hint, inputType: x.inputType }))),
      });
      setPracDone(true);
    } else {
      setPracIdx(nextIdx);
    }
  };

  const handleNextPractice = () => {
    if (!pracFeedback) return;
    const nextIdx = pracIdx + 1;
    setPracFeedback(null);
    if (nextIdx >= pracQuestions.length) {
      const secs = Math.max(1, Math.round((Date.now() - pracStartRef.current) / 1000));
      const acc = Math.round((pracHits / Math.max(1, pracQuestions.length)) * 100);
      onAddLog({ tema: stepKey, step: 'practica', kind: 'intento', pass: true, secs, acc });
      const incomingErrs: TopicSavedError[] = pracFails.map((f) => ({
        q: f.q,
        opts: f.opts,
        ans: f.ans,
        hint: f.hint,
        inputType: f.inputType,
      }));
      onUpdateTopicProgress(step, {
        ...prog,
        practiced: true,
        errs: mergeTopicSavedErrors(prog.errs, incomingErrs),
      });
      setPracDone(true);
    } else {
      setPracIdx(nextIdx);
    }
  };

  const startMinigame = (mode: 'g1' | 'g2') => {
    setGameMode(mode);
    setGameQ(generateTopicQuestion(step));
    setGameHits(0);
    gameHitsRef.current = 0;
    setGameStreak(0);
    gameStreakRef.current = 0;
    setGameTimeLeft(mode === 'g1' ? 40 : 45);
    setGameTyped('');
    setGameStatus('playing');
    setGameFeedback(null);
    gameStartRef.current = Date.now();
  };

  const handleAnswerMinigame = (rawAnswer: string) => {
    if (!gameQ || gameStatus !== 'playing') return;
    const isRight = rawAnswer.trim().toLowerCase() === gameQ.ans.trim().toLowerCase();

    if (gameMode === 'g1') {
      if (isRight) {
        const nextHits = gameHitsRef.current + 1;
        gameHitsRef.current = nextHits;
        setGameHits(nextHits);
        setGameFeedback(null);
        if (nextHits >= 6) {
          const secs = Math.max(1, Math.round((Date.now() - gameStartRef.current) / 1000));
          onAddLog({ tema: stepKey, step: 'juego1', kind: 'intento', pass: true, secs, acc: 100 });
          onUpdateTopicProgress(step, { ...prog, g1: true });
          setGameStatus('won');
          return;
        }
      } else {
        const nextErr = gameStreakRef.current + 1; gameStreakRef.current = nextErr; setGameStreak(nextErr);
        setGameFeedback(null);
        const nextErrs = mergeTopicSavedErrors(prog.errs, [
          {
            q: gameQ.q,
            opts: gameQ.opts,
            ans: gameQ.ans,
            hint: gameQ.hint,
            inputType: gameQ.inputType,
          },
        ]);
        onUpdateTopicProgress(step, { ...prog, errs: nextErrs });
      }
      setGameQ(generateTopicQuestion(step));
      return;
    }

    // Minigame 2: numeric keyboard challenge (5 hits) or conceptual 5-streak blitz
    const isNumericTarget = gameQ.inputType === 'number';
    if (isRight) {
      const nextHits = gameHitsRef.current + 1;
      const nextStreak = gameStreakRef.current + 1;
      gameHitsRef.current = nextHits;
      gameStreakRef.current = nextStreak;
      setGameHits(nextHits);
      setGameStreak(nextStreak);
      setGameFeedback(null);
      const won = isNumericTarget ? nextHits >= 5 : nextStreak >= 5;
      if (won) {
        const secs = Math.max(1, Math.round((Date.now() - gameStartRef.current) / 1000));
        onAddLog({ tema: stepKey, step: 'juego2', kind: 'intento', pass: true, secs, acc: 100 });
        onUpdateTopicProgress(step, { ...prog, g2: true });
        setGameStatus('won');
        return;
      }
    } else {
      gameStreakRef.current = 0;
      setGameStreak(0);
      setGameFeedback(`Era ${gameQ.ans}${isNumericTarget ? '' : ' · Racha reiniciada'}`);
      const nextErrs = mergeTopicSavedErrors(prog.errs, [
        {
          q: gameQ.q,
          opts: gameQ.opts,
          ans: gameQ.ans,
          hint: gameQ.hint,
          inputType: gameQ.inputType,
        },
      ]);
      onUpdateTopicProgress(step, { ...prog, errs: nextErrs });
    }
    setGameTyped('');
    setGameQ(generateTopicQuestion(step));
  };

  const startRepMode = (mode: 'errors' | 'test') => {
    const qs: TopicQuestion[] =
      mode === 'errors'
        ? prog.errs.slice(0, 8).map((e) => ({
            q: e.q,
            opts: e.opts,
            ans: e.ans,
            hint: e.hint,
            inputType: e.inputType,
          }))
        : buildTopicQuiz(step, 6);
    setRepMode(mode);
    setRepQuestions(qs);
    setRepIdx(0);
    setRepHits(0);
    setRepFails([]);
    setRepFeedback(null);
    setRepResult(null);
    repStartRef.current = Date.now();
  };

  const handleAnswerRep = (choice: string) => {
    if (repFeedback || repResult) return;
    const cur = repQuestions[repIdx];
    const right = choice.trim().toLowerCase() === cur.ans.trim().toLowerCase();
    if (right) {
      setRepHits((h) => h + 1);
    } else {
      setRepFails((prev) => [
        ...prev,
        {
          q: cur.q,
          ans: cur.ans,
          yours: choice || '—',
          hint: cur.hint,
          opts: cur.opts,
          inputType: cur.inputType,
        },
      ]);
    }
    if (repMode === 'errors') {
      setRepFeedback({ right, expected: cur.ans, hint: cur.hint });
    } else {
      advanceRepQuestion(right ? repHits + 1 : repHits, right ? repFails : [
        ...repFails,
        {
          q: cur.q,
          ans: cur.ans,
          yours: choice || '—',
          hint: cur.hint,
          opts: cur.opts,
          inputType: cur.inputType,
        },
      ]);
    }
  };

  const advanceRepQuestion = (latestHits = repHits, latestFails = repFails) => {
    const nextIdx = repIdx + 1;
    setRepFeedback(null);
    if (nextIdx < repQuestions.length) {
      setRepIdx(nextIdx);
      return;
    }

    const secs = Math.max(1, Math.round((Date.now() - repStartRef.current) / 1000));
    const total = Math.max(1, repQuestions.length);
    const acc = Math.round((latestHits / total) * 100);
    const rpm = Math.round((latestHits / (secs / 60)) * 10) / 10;

    if (repMode === 'errors') {
      const stillBroken = new Set(latestFails.map((f) => f.q));
      const remainingErrs = prog.errs.filter((e) => stillBroken.has(e.q));
      onAddLog({ tema: stepKey, step: 'revision', kind: 'intento', pass: true, secs, acc });
      onUpdateTopicProgress(step, { ...prog, errs: remainingErrs });
      setRepResult({
        kind: 'errors',
        hits: latestHits,
        total,
        secs,
        acc,
        rpm,
        stars: 0,
        passed: true,
        fails: latestFails,
      });
      return;
    }

    const passed = acc >= 75;
    const stars = calcTopicStars(acc, rpm, 75);
    const review = computeTopicNextReview(prog.revIdx, passed);
    const incomingErrs: TopicSavedError[] = latestFails.map((f) => ({
      q: f.q,
      opts: f.opts,
      ans: f.ans,
      hint: f.hint,
      inputType: f.inputType,
    }));

    onAddLog({
      tema: stepKey,
      step: 'test',
      kind: 'intento',
      pass: passed,
      secs,
      acc,
      rpm,
      stars,
    });

    onUpdateTopicProgress(step, {
      ...prog,
      errs: mergeTopicSavedErrors(prog.errs, incomingErrs),
      passedAt: passed ? prog.passedAt ?? Date.now() : prog.passedAt,
      revIdx: review.revIdx,
      nextReview: review.nextReview,
      lastStars: Math.max(prog.lastStars ?? 0, stars),
    });

    if (passed && !isMastered) {
      onToggleTemario(stepKey, true);
    }

    setRepResult({
      kind: 'test',
      hits: latestHits,
      total,
      secs,
      acc,
      rpm,
      stars,
      passed,
      nextReview: review.nextReview,
      fails: latestFails,
    });
  };

  const blockMM = String(Math.floor(blockSecsLeft / 60)).padStart(2, '0');
  const blockSS = String(blockSecsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-3.5">
      {/* Topic Identity & Mastery Header */}
      <div className="rounded-xl border border-[#352754] bg-[#14121e] p-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#c4b5fd]">
              <span className="font-mono-tabular font-bold text-[#e879f9]">
                Paso #{step} de 350
              </span>
              {stepMeta && (
                <>
                  <span>·</span>
                  <span>
                    {stepMeta.emoji} {stepMeta.stageLabel}: {stepMeta.stageName}
                  </span>
                </>
              )}
              {stepMeta?.sectionHeading && (
                <>
                  <span>·</span>
                  <span className="text-[#a19bb5]">{stepMeta.sectionHeading}</span>
                </>
              )}
            </div>
            <h3 className="mt-1 text-base font-extrabold text-white sm:text-lg">
              {stepMeta?.title ?? `Paso #${step}`}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#a19bb5]">
              <span>
                Estado: <strong style={{ color: mastery.color }}>{mastery.label}</strong>
              </span>
              {prog.lastStars ? (
                <>
                  <span>·</span>
                  <StarsRow count={prog.lastStars} />
                </>
              ) : null}
              {prog.errs.length > 0 && (
                <>
                  <span>·</span>
                  <span className="text-[#fda4af] tabular-nums-ui">
                    {prog.errs.length} error(es) para repasar
                  </span>
                </>
              )}
            </div>
          </div>



        {studySavedMsg && (<div className="mt-2 rounded-lg border border-[#fda4af]/50 bg-[#4c0519]/70 px-3 py-1.5 text-xs font-extrabold text-[#fda4af]">{studySavedMsg}</div>)}






        </div>

        {/* Practice Pair Switcher (4:15 PM block) */}
        {slotContext && slotContext.slot.practiceSteps.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#261e3d] pt-2.5 text-xs">
            <span className="font-bold text-[#c4b5fd]">Temas de hoy para reforzar:</span>
            {slotContext.slot.practiceSteps.map((ps) => {
              const active = ps.step === step;
              return (
                <button
                  key={ps.step}
                  type="button"
                  onClick={() => onSelectStep(ps.step)}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 font-bold transition ${
                    active
                      ? 'border-[#e879f9] bg-[#7c3aed] text-white'
                      : 'border-[#3b285c] bg-[#1b152d] text-[#d8b4fe] hover:border-[#a855f7]'
                  }`}
                >
                  #{ps.step} · {ps.title}
                </button>
              );
            })}
          </div>
        )}

        {/* Schedule Block Controls: 45m Timer & Topic Pinning */}
        {slotContext && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#261e3d] pt-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-tabular font-bold text-[#f0abfc]">
                ⏱️ Bloque {slotContext.dayName} ({slotContext.timeLabel}): {blockMM}:{blockSS}
              </span>
              <button
                type="button"
                onClick={() => setBlockRunning((r) => !r)}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#4c1d95] bg-[#211a36] px-2.5 py-1 font-bold text-[#f5d0fe] hover:border-[#e879f9]"
              >
                {blockRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{blockRunning ? 'Pausar' : 'Iniciar 45m'}</span>
              </button>
              {blockSecsLeft < 45 * 60 && (
                <button
                  type="button"
                  onClick={() => {
                    setBlockRunning(false);
                    setBlockSecsLeft(45 * 60);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#3b285c] bg-[#181326] px-2 py-1 text-[#c4b5fd] hover:text-white"
                  aria-label="Reiniciar temporizador del bloque"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isPinnedSlot && (
                <button
                  type="button"
                  onClick={() => onUnpinSlot(slotContext.slot.pinKey)}
                  className="shrink-0 whitespace-nowrap rounded-lg border border-[#4c1d95] bg-[#211a36] px-2.5 py-1 text-xs font-bold text-[#c4b5fd] hover:border-[#e879f9] hover:text-white"
                >
                  Volver a automático
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPicker((v) => !v)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#4c1d95] bg-[#261c3d] px-2.5 py-1 text-xs font-bold text-[#f5d0fe] hover:border-[#e879f9]"
              >
                {showPicker ? 'Ocultar selector' : 'Cambiar tema del bloque'}
              </button>
            </div>
          </div>
        )}

        {slotContext && showPicker && (
          <div className="mt-3 rounded-xl border border-[#3b285c] bg-[#110e1b] p-3">
            <p className="mb-2 text-xs font-bold text-[#f0abfc]">
              Elegir cualquier tema del Temario (1–350) para {slotContext.dayName} ·{' '}
              {slotContext.timeLabel}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                aria-label="Etapa del temario"
                value={pickerStageId}
                onChange={(e) => {
                  const nextStage = TEMARIO_DATA.find((c) => c.id === e.target.value);
                  setPickerStageId(e.target.value);
                  const first = nextStage?.sections[0]?.items[0]?.step;
                  if (first) setPickerStepNum(first);
                }}
                className="rounded-lg border border-[#4c1d95] bg-[#191429] px-2.5 py-2 text-xs text-[#f4f3f8]"
              >
                {TEMARIO_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.stageLabel}: {c.name} ({c.range})
                  </option>
                ))}
              </select>

              <select
                aria-label="Tema del bloque"
                value={pickerStepNum}
                onChange={(e) => setPickerStepNum(Number(e.target.value))}
                className="rounded-lg border border-[#4c1d95] bg-[#191429] px-2.5 py-2 text-xs text-[#f4f3f8]"
              >
                {stageSteps.map((it) => (
                  <option key={it.step} value={it.step}>
                    #{it.step} · {it.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-2.5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  onPinSlot(slotContext.slot.pinKey, pickerStepNum);
                  onSelectStep(pickerStepNum);
                  setShowPicker(false);
                }}
                className="shrink-0 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-3 py-1.5 text-xs font-extrabold text-white"
              >
                Fijar Paso #{pickerStepNum} en este bloque
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4 On-Page Study Modes Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#2c263d] pb-2.5">
        {(
          [
            { id: 'estudiar' as const, label: '1. Teoría', done: Boolean(prog.studied), locked: false },
            { id: 'practicar' as const, label: '2. Práctica', done: Boolean(prog.practiced), locked: !prog.studied && !isMastered },
            { id: 'minijuegos' as const, label: '3. Juegos', done: Boolean(prog.g1 || prog.g2), locked: !prog.practiced && !isMastered },
            { id: 'repasar' as const, label: '4. Examen', done: Boolean(prog.passedAt), locked: !(prog.g1 || prog.g2) && !isMastered },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.locked}
              onClick={() => !item.locked && setTab(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                item.locked
                  ? 'cursor-not-allowed border-[#252036] bg-[#141120] text-[#5e5673] opacity-60'
                  : active
                    ? 'border-[#e879f9] bg-[#7c3aed] text-white'
                    : 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd] hover:border-[#a855f7]'
              }`}
            >
              {item.locked ? '🔒 ' : ''}{item.label} {item.done && !item.locked ? '✔' : ''}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ESTUDIAR */}
      {tab === 'estudiar' && (
        <div className="space-y-3 rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
          {(() => {
            const lessonData = getTopicLesson(step);
            const padStep = String(step).padStart(2, '0');
            const titleMatch = stepMeta?.title.match(/Tabla del (\d+)/i);
            const multFactor = titleMatch ? Number(titleMatch[1]) : null;
            const getTrickHint = (f: number, n: number) => {
              if (f === 2) return `${n} + ${n}`;
              if (f === 10) return `${n} + un cero`;
              if (f === 5) return n % 2 === 0 ? `mitad de ${n}0` : `${n - 1}×5 + 5`;
              if (f === 4) return `doble de ${n * 2}`;
              if (f === 3) return `${n * 2} + ${n}`;
              if (f === 9) return `${n * 10} − ${n}`;
              if (f === 11) return `${n * 10} + ${n}`;
              if (f === 12) return `${n * 10} + ${n * 2}`;
              return `${f} × ${n}`;
            };

            return (
              <TheoryCanvasViewer
                step={step}
                title={stepMeta ? `#${step} · ${stepMeta.title}` : `Tema #${step}`}
              >
                <div className="mx-auto max-w-4xl select-none bg-[#14131a] p-6 text-[#e4e4e7] md:p-10">
                  {/* Encabezado limpio */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#272534] pb-4">
                    <div>
                      <span className="inline-block rounded-full border border-[#4c1d95] bg-[#1e1633] px-3 py-0.5 text-[11px] font-bold tracking-wide text-[#c4b5fd]">
                        {stepMeta?.stageName ?? 'Fase 1'}
                      </span>
                      <h2 className="mt-2 text-2xl font-black tracking-tight text-white md:text-3xl">
                        <span className="mr-2 font-mono text-[#a855f7]">{padStep}.</span>
                        {stepMeta?.title ?? `Tema #${step}`}
                      </h2>
                    </div>
                    <div className="rounded-xl border border-[#2a2738] bg-[#1b1924] px-3.5 py-2 text-right font-mono">
                      <div className="text-[10px] uppercase tracking-wider text-[#8b879e]">Progreso</div>
                      <div className="text-sm font-extrabold text-[#f0abfc]">Paso {padStep} / 420</div>
                    </div>
                  </div>

                  {/* Idea central */}
                  <div className="mt-5 rounded-xl border border-[#3b285c] bg-gradient-to-r from-[#221936] to-[#1a1824] p-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#d8b4fe]">
                      Idea Central del Tema
                    </div>
                    <p className="mt-1 text-sm font-semibold leading-relaxed text-white">
                      {lessonData.summary}
                    </p>
                  </div>

                  {/* Dos columnas: Lógica vs Feynman */}
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[#292736] bg-[#1b1a23] p-4">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#38bdf8]">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#0c4a6e] text-[11px] text-[#7dd3fc]">1</span>
                        <span>De dónde sale (Lógica)</span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#d4d4d8]">
                        {lessonData.keyRule}
                      </p>
                      <div className="mt-3 rounded-lg border border-[#262433] bg-[#14131b] px-3 py-2 text-xs text-[#a1a1aa]">
                        <strong className="text-[#e4e4e7]">Qué varía:</strong> {lessonData.whatChanges}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#292736] bg-[#1b1a23] p-4">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#34d399]">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#064e3b] text-[11px] text-[#6ee7b7]">2</span>
                        <span>Explicación Feynman (Simple)</span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#d4d4d8]">
                        {lessonData.otherWay}
                      </p>
                    </div>
                  </div>

                  {/* Tabla rápida del 1 al 20 (cuando aplica) */}
                  {multFactor !== null && (
                    <div className="mt-5 rounded-xl border border-[#292736] bg-[#1b1a23] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#f472b6]">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#831843] text-[11px] text-[#f9a8d4]">★</span>
                          <span>Tabla Rápida del {multFactor} (del 1 al 20)</span>
                        </div>
                        <span className="text-[11px] text-[#8b879e]">Columna 1: del 1 al 10 · Columna 2: del 11 al 20</span>
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-x-5 gap-y-1.5 font-mono text-xs sm:grid-cols-2">
                        {Array.from({ length: 10 }, (_, idx) => {
                          const leftN = idx + 1;
                          const rightN = idx + 11;
                          return (
                            <div key={leftN} className="contents">
                              <div className="flex items-center justify-between rounded-lg border border-[#262433] bg-[#14131b] px-3 py-1.5">
                                <span>
                                  <span className="text-[#c4b5fd]">{multFactor} × {String(leftN).padStart(2, ' ')}</span>
                                  <span className="mx-1.5 text-[#52525b]">=</span>
                                  <strong className="text-[#86efac]">{multFactor * leftN}</strong>
                                </span>
                                <span className="text-[11px] text-[#9ca3af]">({getTrickHint(multFactor, leftN)})</span>
                              </div>
                              <div className="flex items-center justify-between rounded-lg border border-[#262433] bg-[#14131b] px-3 py-1.5">
                                <span>
                                  <span className="text-[#c4b5fd]">{multFactor} × {rightN}</span>
                                  <span className="mx-1.5 text-[#52525b]">=</span>
                                  <strong className="text-[#86efac]">{multFactor * rightN}</strong>
                                </span>
                                <span className="text-[11px] text-[#9ca3af]">({getTrickHint(multFactor, rightN)})</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Ejemplos aplicados en tarjetas numeradas */}
                  <div className="mt-5 rounded-xl border border-[#292736] bg-[#1b1a23] p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#fbbf24]">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#78350f] text-[11px] text-[#fcd34d]">3</span>
                      <span>Ejemplos Cotidianos Paso a Paso</span>
                    </div>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {lessonData.examples.map((ex, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 rounded-lg border border-[#262433] bg-[#14131b] p-3 text-xs leading-relaxed text-[#e4e4e7]">
                          <span className="mt-0.5 rounded bg-[#272534] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#c4b5fd]">
                            0{idx + 1}
                          </span>
                          <span>{ex}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Alerta de precisión */}
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#3f2329] bg-[#211519] px-4 py-3 text-xs text-[#fecdd3]">
                    <span>
                      <strong>Antes de ir a Practicar:</strong> Explica este tema en voz alta con tus propias palabras y detecta cualquier error de signo o lectura en los juegos.
                    </span>
                  </div>
                </div>
              </TheoryCanvasViewer>
            );
          })()}

          <div className="flex flex-wrap items-center gap-2 pt-1">









            <button
              type="button"
              onClick={() => { if (!prog.studied) handleMarkTheoryRead(); setTab('practicar'); }}
              className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
            >
              Ir a Practicar →
            </button>











          </div>




        </div>
      )}

      {/* TAB 2: PRACTICAR */}
      {tab === 'practicar' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
          {pracDone ? (
            <div className="text-center">
              <div className="text-3xl">🧭</div>
              <p className="mt-2 text-base font-extrabold text-[#f5d0fe] tabular-nums-ui">
                {pracHits} de {pracQuestions.length} correctas
              </p>
              <p className="mt-1 text-xs text-[#a19bb5]">
                {pracFails.length > 0
                  ? `${pracFails.length} ejercicio(s) guardado(s) en Repasar para reforzarlos luego.`
                  : 'Práctica limpia sin errores. Ya puedes probar los Minijuegos.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={handleRestartPractice}
                  className="shrink-0 whitespace-nowrap rounded-xl border border-[#4c1d95] bg-[#261c3d] px-4 py-2 text-xs font-extrabold text-[#f5d0fe]"
                >
                  ↻ Practicar otra serie
                </button>
                <button
                  type="button"
                  onClick={() => setTab('minijuegos')}
                  className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
                >
                  Ir a Minijuegos →
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between rounded-xl border border-[#2c263d] bg-[#191528] px-3.5 py-2 text-xs font-extrabold">
                <span className="text-[#86efac]">✓ Correcto: {pracHits} / {pracQuestions.length}</span>
                <span className="font-mono text-sm text-[#f0abfc]">⏱️ {pracIdx + 1}/{pracQuestions.length}</span>
                <span className="text-[#fda4af]">✗ Error: {pracFails.length}</span>
              </div>

              <div className="my-5 text-center text-xl font-black text-white sm:text-2xl">
                {pracQuestions[pracIdx]?.q}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {pracQuestions[pracIdx]?.opts.map((opt, idx) => (
                  <button
                    key={`${opt}-${idx}`}
                    type="button"
                    onClick={() => handleAnswerPractice(opt)}
                    className="rounded-xl border border-[#4c1d95] bg-[#211a36] px-3 py-2.5 text-sm font-extrabold text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MINIJUEGOS */}
      {tab === 'minijuegos' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
          {gameMode === 'menu' && (




















          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => startMinigame('g1')}
                className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-4 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
              >
                <div className="text-xs font-bold text-[#c4b5fd]">
                  40 segundos · 6 aciertos {prog.g1 ? '✔' : ''}
                </div>
                <div className="mt-1 font-extrabold text-[#f5d0fe]">
                  ⚡ Minijuego 1 · Elección Rápida
                </div>
                <p className="mt-1 text-xs text-[#a19bb5]">
                  Responde contrarreloj con 4 opciones. Cada error resta 3 segundos.
                </p>
              </button>

              <button
                type="button"
                onClick={() => startMinigame('g2')}
                className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-4 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
              >
                <div className="text-xs font-bold text-[#c4b5fd]">
                  45 segundos · Meta 5 {prog.g2 ? '✔' : ''}
                </div>
                <div className="mt-1 font-extrabold text-[#f5d0fe]">
                  🔥 Minijuego 2 · Reto Veloz
                </div>
                <p className="mt-1 text-xs text-[#a19bb5]">
                  Escribe el resultado exacto (cálculo) o logra 5 seguidas sin fallar (teoría).
                </p>
              </button>
            </div>
          )}

          {(gameMode === 'g1' || gameMode === 'g2') && gameStatus === 'playing' && gameQ && (
            <div className="text-center">
              <div className="flex items-center justify-between rounded-xl border border-[#2c263d] bg-[#191528] px-3.5 py-2 text-xs font-extrabold">
                <span className="text-[#86efac]">✓ Correcto: {gameHits} / {gameMode === 'g1' ? 6 : 5}</span>
                <span className="font-mono text-sm text-[#f0abfc]">⏱️ {gameTimeLeft}s</span>
                <span className="text-[#fda4af]">✗ Error: {gameStreak}</span>
              </div>

              <div className="my-5 text-xl font-black text-white sm:text-2xl">{gameQ.q}</div>

              {false ? (
                <div />
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {gameQ.opts.map((opt, idx) => (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      onClick={() => handleAnswerMinigame(opt)}
                      className="rounded-xl border border-[#4c1d95] bg-[#211a36] px-3 py-2.5 text-sm font-extrabold text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {gameFeedback && (
                <p className="mt-3 text-xs font-bold text-[#fda4af]">✘ {gameFeedback}</p>
              )}
            </div>
          )}

          {(gameMode === 'g1' || gameMode === 'g2') && gameStatus === 'won' && (
            <div className="text-center">
              <div className="text-3xl">🏆</div>
              <p className="mt-1 text-base font-extrabold text-[#86efac]">
                ✔ ¡Superaste {gameMode === 'g1' ? 'Elección Rápida' : 'Reto Veloz'}!
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setGameMode('menu')}
                  className="shrink-0 whitespace-nowrap rounded-xl border border-[#4c1d95] bg-[#261c3d] px-4 py-2 text-xs font-extrabold text-[#f5d0fe]"
                >
                  Ver Minijuegos
                </button>
                <button
                  type="button"
                  onClick={() => setTab('repasar')}
                  className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
                >
                  Ir al Test del Tema →
                </button>
              </div>
            </div>
          )}

          {(gameMode === 'g1' || gameMode === 'g2') && gameStatus === 'lost' && (
            <div className="text-center">
              <div className="text-3xl">⏰</div>
              <p className="mt-1 text-sm font-extrabold text-[#fda4af]">
                Se acabó el tiempo · Lograste {gameHits} acierto(s)
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => startMinigame(gameMode)}
                  className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
                >
                  ↻ Reintentar
                </button>
                <button
                  type="button"
                  onClick={() => setGameMode('menu')}
                  className="shrink-0 whitespace-nowrap rounded-xl border border-[#4c1d95] bg-[#261c3d] px-4 py-2 text-xs font-extrabold text-[#f5d0fe]"
                >
                  Volver
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: REPASAR Y TEST */}
      {tab === 'repasar' && (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4">
          {repMode === 'hub' && (
            <div className="space-y-3">
                        {(() => {
            const diag = getVisualDiagramForStep(step);
            if (!diag) return null;
            return (
              <div className="rounded-xl border border-[#38bdf8]/40 bg-[#0c192c]/60 p-3.5">
                <p className="mb-2 text-xs font-extrabold text-[#7dd3fc]">{diag.title}</p>
                <div className="space-y-1.5">
                  {diag.steps.map((st, idx) => (
                    <div key={idx} className="flex flex-wrap items-center gap-2 rounded-lg bg-[#111827]/90 px-3 py-2 text-xs">
                      <span className="font-mono font-extrabold text-[#fde047]">{st.left}</span>
                      <span className="font-bold text-[#38bdf8]">{st.arrow}</span>
                      <span className="font-mono font-extrabold text-[#86efac]">{st.right}</span>
                      <span className="text-[#cbd5e1]">— {st.note}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={prog.errs.length === 0}
                  onClick={() => startRepMode('errors')}
                  className={`rounded-xl border p-4 text-left transition ${
                    prog.errs.length === 0
                      ? 'cursor-not-allowed border-[#2c263d] bg-[#1a152b]/50 opacity-50'
                      : 'border-[#a855f7] bg-[#7c3aed]/20 hover:border-[#f0abfc] hover:bg-[#a855f7]/35'
                  }`}
                >
                  <div className="text-xs font-bold text-[#c4b5fd] tabular-nums-ui">
                    {prog.errs.length} pendiente(s)
                  </div>
                  <div className="mt-1 font-extrabold text-[#f5d0fe]">
                    🔍 Repasar errores guardados
                  </div>
                  <p className="mt-1 text-xs text-[#a19bb5]">
                    {prog.errs.length === 0
                      ? 'Sin errores pendientes en este paso.'
                      : 'Vuelve a resolver únicamente los ejercicios que fallaste.'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => startRepMode('test')}
                  className="rounded-xl border border-[#e879f9] bg-gradient-to-br from-[#581c87]/60 to-[#3b0764]/60 p-4 text-left transition hover:brightness-110"
                >
                  <div className="text-xs font-bold text-[#f0abfc]">
                    6 preguntas · Apruebas con 75%+
                  </div>
                  <div className="mt-1 font-extrabold text-white">
                    🏆 Test del Tema y Repaso Espaciado
                  </div>
                  <p className="mt-1 text-xs text-[#d8b4fe]">
                    Al aprobar se marca el Paso #{step} en tu Temario y programa el siguiente repaso.
                  </p>
                </button>
              </div>

              {nextPendingStep && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2c2246] bg-[#191429] px-3.5 py-2.5 text-xs">
                  <span className="text-[#c4b5fd]">
                    Siguiente pendiente: <strong className="text-white">#{nextPendingStep.step} · {nextPendingStep.title}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectStep(nextPendingStep.step)}
                    className="shrink-0 whitespace-nowrap rounded-lg border border-[#4c1d95] bg-[#261c3d] px-3 py-1 font-bold text-[#f5d0fe] hover:border-[#e879f9]"
                  >
                    Abrir siguiente →
                  </button>
                </div>
              )}
            </div>
          )}

          {(repMode === 'errors' || repMode === 'test') && !repResult && (
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold text-[#f0abfc] tabular-nums-ui">
                <span>
                  {repMode === 'errors' ? 'Repaso de errores' : 'Test del Tema'} · {repIdx + 1}/
                  {repQuestions.length}
                </span>
                <span>Aciertos: {repHits}</span>
              </div>
              <div className="my-4 text-center text-lg font-black text-white sm:text-xl">
                {repQuestions[repIdx]?.q}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {repQuestions[repIdx]?.opts.map((opt, idx) => (
                  <button
                    key={`${opt}-${idx}`}
                    type="button"
                    disabled={Boolean(repFeedback)}
                    onClick={() => handleAnswerRep(opt)}
                    className="rounded-xl border border-[#4c1d95] bg-[#211a36] px-3 py-2.5 text-sm font-extrabold text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {repFeedback && (
                <div className="mt-4 text-center">
                  <p
                    className={`text-sm font-extrabold ${
                      repFeedback.right ? 'text-[#86efac]' : 'text-[#fda4af]'
                    }`}
                  >
                    {repFeedback.right ? '✔ Corregido' : `✘ Era ${repFeedback.expected}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => advanceRepQuestion()}
                    className="mt-3 shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Siguiente →
                  </button>
                </div>
              )}
            </div>
          )}

          {repResult && (
            <div className="text-center">
              {repResult.kind === 'test' ? (
                <>
                  <div className="text-3xl tracking-[4px]">
                    <StarsRow count={repResult.stars} />
                  </div>
                  <p className="mt-2 text-base font-extrabold text-white">
                    {repResult.passed
                      ? `✔ ¡Paso #${step} aprobado y marcado en el Temario!`
                      : 'Casi. Repasa los errores e inténtalo de nuevo.'}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums-ui">
                    <div className="rounded-lg border border-[#3b285c] bg-[#1a152b] p-2.5">
                      <div className="text-[#a19bb5]">Precisión</div>
                      <div className="font-mono-tabular mt-0.5 text-lg font-black text-white">
                        {repResult.acc}%
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#3b285c] bg-[#1a152b] p-2.5">
                      <div className="text-[#a19bb5]">Velocidad</div>
                      <div className="font-mono-tabular mt-0.5 text-lg font-black text-white">
                        {repResult.rpm} <span className="text-[10px] font-normal">r/m</span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#3b285c] bg-[#1a152b] p-2.5">
                      <div className="text-[#a19bb5]">Duración</div>
                      <div className="font-mono-tabular mt-0.5 text-lg font-black text-white">
                        {repResult.secs}s
                      </div>
                    </div>
                  </div>
                  {repResult.nextReview && (
                    <p className="mt-2.5 text-xs text-[#c4b5fd]">
                      🔁 Próximo repaso programado:{' '}
                      {new Date(repResult.nextReview).toLocaleDateString('es-PE', {
                        day: '2-digit',
                        month: '2-digit',
                      })}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="text-3xl">🔍</div>
                  <p className="mt-1 text-base font-extrabold text-[#f5d0fe]">
                    Corregiste {repResult.hits} de {repResult.total} errores
                  </p>
                </>
              )}

              {repResult.fails.length > 0 && (
                <div className="mt-3 max-h-36 space-y-1.5 overflow-y-auto text-left">
                  {repResult.fails.map((f, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#ef4444]/40 bg-[#dc2626]/15 px-3 py-2 text-xs"
                    >
                      {f.q} · Pusiste: <span className="text-[#fca5a5]">{f.yours}</span> · Correcta:{' '}
                      <strong className="text-[#86efac]">{f.ans}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setRepMode('hub')}
                  className="shrink-0 whitespace-nowrap rounded-xl border border-[#4c1d95] bg-[#261c3d] px-4 py-2 text-xs font-extrabold text-[#f5d0fe]"
                >
                  Volver
                </button>
                {nextPendingStep && repResult.passed && (
                  <button
                    type="button"
                    onClick={() => onSelectStep(nextPendingStep.step)}
                    className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Avanzar al Paso #{nextPendingStep.step} →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}














