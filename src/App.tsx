import { DayAdapterModal } from './components/DayAdapterModal';
import { getTodayAdaptation, confirmArrivalOrWake, registerDailyWakeNow, getTodayWakeRecord, fmtMin, type ActiveDayAdaptation } from './utils/dayAdapter';
import { getLiveCoachAdvice } from './utils/focusCoach';
import { formatStudyDuration, loadStudyStreak, type StudyStreakState } from './utils/studyStreak';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Cloud, Lock, LogIn, LogOut } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { PrivateGate } from './components/PrivateGate';
import { auth, logoutCloud, pullUserProgressFromCloud, pushAllLocalProgressToCloud } from './utils/firebaseCloud';
import { resetAllProgress } from './utils/storage';
import { STORAGE_KEYS } from './utils/storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, BookOpen, Calendar, ChevronLeft, ChevronRight, Download, RotateCcw } from 'lucide-react';
import { BasicLessonModal } from './components/BasicLessonModal';
import { CourseModal } from './components/CourseModal';
import { ModalShell } from './components/ModalShell';
import { PlanModal } from './components/PlanModal';
import { RutaModal } from './components/RutaModal';
import { ScheduleGrid } from './components/ScheduleGrid';
import { StatsModal } from './components/StatsModal';
import { TemarioModal } from './components/TemarioModal';
import { TopicStudioModal } from './components/TopicStudioModal';
import { WeeklyTestModal } from './components/WeeklyTestModal';
import { getDueTemas } from './utils/quizEngine';
import {
  formatClock12h,
  getActiveScheduleState,
  getTemarioProgressSummary,
  PISCO_TIPS,
  TEMAS_META,
} from './utils/scheduleData';
import { generateStandaloneHtml } from './utils/standaloneHtml';
import {
  appendLogEntry,
  loadCheckboxMap,
  loadLogEntries,
  loadRutaState,
  loadSatScores,
  loadSchedulePins,
  loadStudyProgress,
  loadTopicStudyState,
  lsSet,
} from './utils/storage';
import {
  getActiveStageSummary,
  getCourseWeekJumps,
  getTemarioStepByNumber,
  getWeekIndexForDate,
  getWeekScheduleSummary,
  makeSlotKey,
  resolveWeeklyTemarioSlots,
  TOTAL_SCHEDULE_WEEKS,
} from './utils/temarioSchedule';
import { getDueTemarioSteps } from './utils/topicEngine';
import type {
  CourseType,
  LinkedInteractive,
  LogEntry,
  ResolvedScheduleSlot,
  RutaState,
  RutaTopicProgress,
  SatScoreRecord,
  SchedulePinMap,
  StudyProgressState,
  TemaId,
  TopicStepProgress,
  TopicStudyState,
} from './utils/types';

type ActiveModal =
  | { kind: 'none' }
  | {
      kind: 'topic';
      step: number;
      initialTab?: 'estudiar' | 'practicar' | 'minijuegos' | 'repasar';
      slotMeta?: { dayName: string; timeLabel: string; slotKey: string };
    }
  | { kind: 'ruta'; temaId: TemaId; initialView: 'ruta' | 'repaso'; title: string }
  | { kind: 'course'; courseType: CourseType; title: string }
  | { kind: 'weekly'; initialMode: 'test' | 'progress'; title: string }
  | { kind: 'basic'; cellTitle: string; title: string }
  | { kind: 'repaso' }
  | { kind: 'temario' }
  | { kind: 'plan' }
  | { kind: 'stats' };

export default function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || sessionStorage.getItem('horario_unlocked_v1') === '1');
  const [now, setNow] = useState<Date>(() => new Date());
  const [studyProgress, setStudyProgress] = useState<StudyProgressState>(() =>
    loadStudyProgress(),
  );
  const [satScores, setSatScores] = useState<SatScoreRecord[]>(() => loadSatScores());
  const [rutaState, setRutaState] = useState<RutaState>(() => loadRutaState());
  const [logEntries, setLogEntries] = useState<LogEntry[]>(() => loadLogEntries());
  const [temarioMap, setTemarioMap] = useState<Record<string, number>>(() =>
    loadCheckboxMap('temario_v1'),
  );
  const [planMap, setPlanMap] = useState<Record<string, number>>(() =>
    loadCheckboxMap('plan_v1'),
  );
  const [pinMap, setPinMap] = useState<SchedulePinMap>(() => loadSchedulePins());
  const [topicStudyState, setTopicStudyState] = useState<TopicStudyState>(() =>
    loadTopicStudyState(),
  );
  const [modal, setModal] = useState<ActiveModal>({ kind: 'none' });
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [visualTheme, setVisualTheme] = useState<'dark' | 'warm'>(() => { try { return localStorage.getItem('horario_visual_theme_v1') === 'warm' ? 'warm' : 'dark'; } catch { return 'dark'; } });

  useEffect(() => {
    document.documentElement.dataset.theme = visualTheme;
    try {
      localStorage.setItem('horario_visual_theme_v1', visualTheme);
    } catch {}
  }, [visualTheme]);

  const cycleVisualTheme = () => {
    setVisualTheme((prev) => (prev === 'dark' ? 'warm' : 'dark'));
  };
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => { setInstallPrompt(null); setIsStandalone(true); };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === 'accepted') setInstallPrompt(null);
      return;
    }
    alert('📲 Para instalar la App:\n\n• En PC (Chrome/Edge): Haz clic en el ícono de pantalla con flecha (derecha de la barra de direcciones) → Instalar.\n• En Celular (Android): Toca los 3 puntos (⋮) arriba a la derecha → "Instalar aplicación" o "Agregar a la pantalla principal".');
  };
  const [streak, setStreak] = useState<StudyStreakState>(() => loadStudyStreak());

  useEffect(() => {
    const syncStreak = () => setStreak(loadStudyStreak());
    window.addEventListener('study-streak-updated', syncStreak);
    return () => window.removeEventListener('study-streak-updated', syncStreak);
  }, []);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      if (cloudUser) {
        void pushAllLocalProgressToCloud(cloudUser, STORAGE_KEYS);
      }
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [cloudUser]);
  const [showAuthModal, setShowAuthModal] = useState(false); const [showDayAdapter, setShowDayAdapter] = useState(false); const [dayAdaptation, setDayAdaptation] = useState<ActiveDayAdaptation | null>(() => getTodayAdaptation()); const [todayWake, setTodayWake] = useState(() => getTodayWakeRecord()); const [showCoachDetails, setShowCoachDetails] = useState(false);
  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number>(() => { const s = Number(localStorage.getItem('horario_last_week_v1')); return Number.isFinite(s) && s >= 0 ? s : getWeekIndexForDate(new Date()); });
  const currentWeekIdx = getWeekIndexForDate(now);
  const prevAutoWeekRef = useRef(currentWeekIdx);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => { lsSet('horario_last_week_v1', selectedWeekIdx); }, [selectedWeekIdx]);

  const reloadAllFromStorage = useCallback(() => {
    setStudyProgress(loadStudyProgress());
    setSatScores(loadSatScores());
    setRutaState(loadRutaState());
    setLogEntries(loadLogEntries());
    setTemarioMap(loadCheckboxMap('temario_v1'));
    setPlanMap(loadCheckboxMap('plan_v1'));
    setPinMap(loadSchedulePins());
    setTopicStudyState(loadTopicStudyState());
    setStreak(loadStudyStreak());
    const cw = Number(localStorage.getItem('horario_last_week_v1')); if (Number.isFinite(cw) && cw >= 0) setSelectedWeekIdx(cw);
    
  }, []);

    useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setCloudUser(u);
      if (u) {
        const restored = await pullUserProgressFromCloud(u, STORAGE_KEYS);
        if (restored) {
          reloadAllFromStorage();
          setDownloadToast('☁️ Progreso sincronizado con tu cuenta');
          window.setTimeout(() => setDownloadToast(null), 3000);
        }
      }
    });
    return () => unsub();
  }, [reloadAllFromStorage]);
  const weekSummary = useMemo(
    () => getWeekScheduleSummary(selectedWeekIdx),
    [selectedWeekIdx],
  );
  const courseJumps = useMemo(() => getCourseWeekJumps(), []);
  const allWeekSummaries = useMemo(
    () => Array.from({ length: TOTAL_SCHEDULE_WEEKS }, (_, idx) => getWeekScheduleSummary(idx)),
    [],
  );

  const resolvedSlots = useMemo<Record<string, ResolvedScheduleSlot>>(
    () => resolveWeeklyTemarioSlots(temarioMap, pinMap, selectedWeekIdx),
    [temarioMap, pinMap, selectedWeekIdx],
  );

  const maxUnlockedWeekIdx = useMemo(() => {
    let unlocked = 0;
    for (let w = 0; w < TOTAL_SCHEDULE_WEEKS - 1; w++) {
      const slots = resolveWeeklyTemarioSlots(temarioMap, pinMap, w);
      const steps = Array.from(new Set(Object.values(slots).map((s) => s.primaryStep?.step).filter((n): n is number => typeof n === "number")));
      const allDone = steps.length === 0 || steps.every((st) => Boolean(temarioMap[`step_${st}`]));
      if (allDone) {
        unlocked = w + 1;
      } else {
        break;
      }
    }
    return unlocked;
  }, [temarioMap, pinMap]);

  
  const activeStage = useMemo(() => getActiveStageSummary(temarioMap), [temarioMap]);

  const handleResetProgress = useCallback(async () => {
    const ok = window.confirm('¿Seguro que deseas reiniciar TODO tu progreso, estrellas y porcentajes a 0%? Esta acción borrará el avance local y en la nube.');
    if (!ok) return;
    for (const k of STORAGE_KEYS) {
      window.localStorage.removeItem(k);
    }
    reloadAllFromStorage();
    setSelectedWeekIdx(0);
    if (cloudUser) {
      await pushAllLocalProgressToCloud(cloudUser, STORAGE_KEYS);
    }
    setDownloadToast('Progreso reiniciado al 0%.');
    window.setTimeout(() => setDownloadToast(null), 3500);
  }, [cloudUser, reloadAllFromStorage]);
  const handleDownloadHtml = useCallback(() => {
    const html = generateStandaloneHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'horario-interactivo-fase-1-verano-pisco.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadToast('Archivo HTML completo descargado.');
    window.setTimeout(() => setDownloadToast(null), 3500);
  }, []);

  const handleSelectStudyBlock = useCallback(
    (
      colIdx: number,
      startMin: number,
      timeLabel: string,
      dayName: string,
      cellTitle: string,
    ) => {
      if (dayName === 'Sábado' && cellTitle === 'Test Semanal') {
        setModal({
          kind: 'weekly',
          initialMode: 'test',
          title: 'Sábado · Test Semanal',
        });
        return;
      }
      if (dayName === 'Sábado' && cellTitle === 'Ver Progreso') {
        setModal({
          kind: 'weekly',
          initialMode: 'progress',
          title: 'Sábado · Ver Progreso e Historial (/20)',
        });
        return;
      }

      const slotKey = makeSlotKey(colIdx, startMin);
      const slot = resolvedSlots[slotKey];

      // Si es hoy Lunes 14 (Semana 1, colIdx === 0), abre la guía de Introducción
      if (false) {
        setModal({
          kind: 'plan',
        });
        return;
      }

      const fallbackStep =
        slot?.primaryStep?.step ??
        slot?.practiceSteps[0]?.step ??
        1;

      setModal({
        kind: 'topic',
        step: fallbackStep,
        initialTab: startMin === 480 ? 'estudiar' : startMin === 545 ? 'practicar' : 'minijuegos',
        slotMeta: { dayName, timeLabel, slotKey },
      });
    },
    [resolvedSlots, selectedWeekIdx],
  );

  const handleCompleteCourseStage = useCallback(
    (course: CourseType, stage: 'g1' | 'g2' | 'ex') => {
      setStudyProgress((prev) => {
        const next: StudyProgressState = {
          ...prev,
          [course]: { ...prev[course], [stage]: true },
        };
        lsSet('study_prog_v2', next);
        return next;
      });
    },
    [],
  );

  const handleSaveSatScore = useCallback((record: SatScoreRecord) => {
    setSatScores((prev) => {
      const next = [...prev, record];
      lsSet('sat_scores_v1', next);
      return next;
    });
  }, []);

  const handleUpdateRuta = useCallback((temaId: TemaId, nextTopic: RutaTopicProgress) => {
    setRutaState((prev) => {
      const next: RutaState = { ...prev, [temaId]: nextTopic };
      lsSet('ruta_v1', next);
      return next;
    });
  }, []);

  const handleAddLog = useCallback((entry: Omit<LogEntry, 'ts'>) => {
    setLogEntries((prev) => appendLogEntry(prev, entry));
  }, []);

  const handleToggleTemario = useCallback((key: string, forceValue?: boolean) => {
    setTemarioMap((prev) => {
      const next = { ...prev };
      const shouldCheck = forceValue !== undefined ? forceValue : !next[key];
      if (shouldCheck) next[key] = 1;
      else delete next[key];
      lsSet('temario_v1', next);
      return next;
    });
  }, []);

  const handleTogglePlan = useCallback((key: string) => {
    setPlanMap((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = 1;
      lsSet('plan_v1', next);
      return next;
    });
  }, []);

  const handleUpdateTopicProgress = useCallback((step: number, nextProg: TopicStepProgress) => {
    setTopicStudyState((prev) => {
      const next: TopicStudyState = { ...prev, [`step_${step}`]: nextProg };
      lsSet('topic_study_v1', next);
      return next;
    });
  }, []);

  const handlePinSlot = useCallback((pinKey: string, step: number) => {
    setPinMap((prev) => {
      const next: SchedulePinMap = { ...prev, [pinKey]: { step } };
      lsSet('schedule_temario_v1', next);
      return next;
    });
  }, []);

  const handleUnpinSlot = useCallback((pinKey: string) => {
    setPinMap((prev) => {
      const next = { ...prev };
      delete next[pinKey];
      if (pinKey.startsWith('w0-')) {
        delete next[pinKey.slice(3)];
      }
      lsSet('schedule_temario_v1', next);
      return next;
    });
  }, []);

  const handleResetAllPins = useCallback(() => {
    setPinMap({});
    lsSet('schedule_temario_v1', {});
  }, []);

  const handleOpenClassicInteractive = useCallback((linked: LinkedInteractive) => {
    if (linked.kind === 'ruta') {
      setModal({
        kind: 'ruta',
        temaId: linked.temaId,
        initialView: 'ruta',
        title: `${TEMAS_META[linked.temaId].emoji} ${TEMAS_META[linked.temaId].name}`,
      });
      return;
    }
    if (linked.kind === 'course') {
      const titles: Record<CourseType, string> = {
        sum: '➕ Clase 1: Sumas Básicas Rápidas',
        t2: '🔢 Clase 1: Tabla del 2',
        neg: '➕ Clase 1: Qué son Negativos',
        mental: '🧠 Clase 2: Suma Mental',
      };
      setModal({
        kind: 'course',
        courseType: linked.courseType,
        title: titles[linked.courseType],
      });
      return;
    }
    setModal({
      kind: 'basic',
      cellTitle: linked.lessonKey,
      title: linked.lessonKey,
    });
  }, []);

  const clock = formatClock12h(now);
  const activeSlot = getActiveScheduleState(now);
  const temarioSummary = getTemarioProgressSummary(temarioMap);
  const dueTemas = getDueTemas(rutaState, now.getTime());
  const dueTemarioSteps = useMemo(
    () => getDueTemarioSteps(topicStudyState, now.getTime()),
    [topicStudyState, now],
  );
  const totalDueCount = dueTemas.length + dueTemarioSteps.length;
  const pinnedCount = Object.keys(pinMap).length;

  const modalTitle = (() => {
    switch (modal.kind) {
      case 'topic': {
        const meta = getTemarioStepByNumber(modal.step);
        return meta ? `${meta.emoji} Tema ${meta.step} · ${meta.title}` : `Tema ${modal.step}`;
      }
      case 'ruta':
        return modal.title;
      case 'course':
        return modal.title;
      case 'weekly':
        return modal.title;
      case 'basic':
        return modal.title;
      case 'repaso':
        return '🔁 Repaso de hoy';
      case 'temario':
        return '📚 Temario Maestro · 350 Pasos UNI';
      case 'plan':
        return '🗓️ Plan de 9 meses · UNI';
      case 'stats':
        return '📊 Informe y Motor Automático';
      default:
        return '';
    }
  })();

  if (!unlocked) {
    return <PrivateGate onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <div className="mx-auto max-w-[1420px] px-3 py-4 sm:px-5 sm:py-5">
      <div className="mb-4 rounded-2xl border border-[#2c263d] bg-[#141220] p-4 shadow-lg sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252036] pb-3.5 xl:flex-nowrap">
          <div>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">
              <span className="whitespace-nowrap">Horario Semanal</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
            <button
              type="button"
              onClick={() => setModal({ kind: 'temario' })}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-md shadow-purple-950/50 hover:shadow-purple-700/40 hover:brightness-110"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Temario ({temarioSummary.done}/{temarioSummary.total})</span>
            </button>

            <button
              type="button"
              style={{ display: 'none' }} onClick={() => setModal({ kind: 'plan' })}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 border border-[#3b285c] bg-[#1e1830]/90 text-[#f5d0fe] shadow-sm hover:border-[#e879f9] hover:bg-[#281f42] hover:text-white"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Plan</span>
            </button>

            <button
              type="button"
              onClick={() => setModal({ kind: 'stats' })}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 border border-[#3b285c] bg-[#1e1830]/90 text-[#f5d0fe] shadow-sm hover:border-[#e879f9] hover:bg-[#281f42] hover:text-white"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Informe</span>
            </button>

            {totalDueCount > 0 && (
              <button
                type="button"
                onClick={() => setModal({ kind: 'repaso' })}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 bg-gradient-to-r from-[#c026d3] to-[#e11d48] text-white shadow-md shadow-fuchsia-950/50 hover:brightness-110"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Repasar ({totalDueCount})</span>
              </button>
            )}

            {cloudUser ? (
              <div onClick={() => setShowAuthModal(true)} title="Haz clic para asociar o editar tu número de celular" className="cursor-pointer inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 border border-emerald-500/40 bg-emerald-950/40 text-emerald-200 shadow-sm hover:border-emerald-400 hover:bg-emerald-900/50">
                <Cloud className="h-3.5 w-3.5 text-emerald-400" />
                <span className="max-w-[105px] truncate">
                  {cloudUser.email || cloudUser.phoneNumber || 'Cuenta activa'}
                </span>
                <button
                  type="button"
                  onClick={async (e) => { e.stopPropagation();
                    await logoutCloud();
                    for (const k of STORAGE_KEYS) window.localStorage.removeItem(k);
                    window.localStorage.removeItem('linked_phone_v1');
                    reloadAllFromStorage();
                  }}
                  className="ml-1 rounded p-0.5 text-rose-300 hover:bg-rose-900/50 hover:text-white"
                  title="Cerrar sesión"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 bg-gradient-to-r from-[#9333ea] to-[#c026d3] font-extrabold text-white shadow-md hover:brightness-110"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Iniciar sesión</span>
              </button>
            )}
            {dayAdaptation?.waitingReturn && dayAdaptation.scenario === 'outing' && (
              <button
                type="button"
                onClick={() => {
                  const updated = confirmArrivalOrWake(false);
                  if (updated) { setDayAdaptation(updated); setShowDayAdapter(true); }
                }}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-400/60 bg-sky-950/60 px-3 text-xs font-extrabold text-sky-200 shadow-sm transition hover:bg-sky-900/70"
              >
                <span>🏠 Ya volví</span>
              </button>
            )}
            {(
            <button
              type="button"
              disabled={Boolean(todayWake) || (!todayWake && !dayAdaptation?.waitingReturn && ((streak as any)?.todaySeconds ?? 0) > 0)}
              onClick={() => {
                const res = registerDailyWakeNow(((streak as any)?.todaySeconds ?? 0) > 0);
                setTodayWake(getTodayWakeRecord());
                if (res.adaptation) setDayAdaptation(res.adaptation);
                if (res.diagnosis) setShowDayAdapter(true);
                if (res.adaptation && (now.getHours() * 60 + now.getMinutes() > 8 * 60 + 30)) setShowDayAdapter(true);
              }}
              title={todayWake ? `Despertar registrado: ${fmtMin(todayWake.wakeMin)}` : ((streak as any)?.todaySeconds ?? 0) > 0 && !dayAdaptation?.waitingReturn ? 'Omitido hoy porque ya iniciaste estudio sin marcarlo' : 'Registrar hora real de despertar'}
              className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-extrabold shadow-sm transition ${
                todayWake
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300 cursor-default'
                  : ((streak as any)?.todaySeconds ?? 0) > 0 && !dayAdaptation?.waitingReturn
                  ? 'border-white/10 bg-[#181526] text-[#7a7391] cursor-not-allowed'
                  : 'border-emerald-400/60 bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:brightness-110'
              }`}
            >
              <span>
                {todayWake
                  ? `✅ Desperté ${fmtMin(todayWake.wakeMin)}`
                  : ((streak as any)?.todaySeconds ?? 0) > 0 && !dayAdaptation?.waitingReturn
                  ? '🕒 Omitido hoy'
                  : '🌅 Ya desperté'}
              </span>
            </button>
            )}
            <button
              type="button"
              onClick={() => setShowDayAdapter(true)}
              className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 active:scale-95 border shadow-sm ${
                dayAdaptation
                  ? 'border-amber-400 bg-amber-950/50 text-amber-200'
                  : 'border-[#3b285c] bg-[#1e1830]/90 text-[#f5d0fe] hover:border-[#e879f9] hover:bg-[#281f42] hover:text-white'
              }`}
              title="Adaptar el horario del día por imprevistos"
            >
              <span>{dayAdaptation ? (dayAdaptation.emoji + " Día adaptado") : "🔄 Adaptar día"}</span>
            </button>
                        <button
              type="button"
              onClick={cycleVisualTheme}
              title={visualTheme === 'dark' ? 'Noche Original (clic para Noche Cálida sin luz azul)' : 'Noche Cálida (clic para volver a Noche Original)'} className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#3a285c] bg-[#130f20] px-3 font-mono text-xs font-extrabold leading-none text-[#f5d0fe] hover:border-fuchsia-400/50">{visualTheme === 'dark' ? '🌌' : '🕯️'} {clock.time}
            </button>
          </div>
        </div>

        {downloadToast && (
          <div className="mt-3 rounded-xl bg-[#052e16] px-2.5 py-1.5 text-[11px] font-bold text-[#86efac]">
            ✔ {downloadToast}
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3">
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-bold text-[#e2dff0]">
                {activeStage.nextStep
                  ? `Siguiente tema: Tema ${activeStage.nextStep.step} · ${activeStage.nextStep.title}`
                  : '¡Todos los temas aprobados!'}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  title={`Racha: ${streak.streakDays} día(s) seguido(s) · Tiempo efectivo hoy: ${formatStudyDuration(streak.todaySeconds)} · Total acumulado: ${formatStudyDuration(streak.totalSeconds)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-950/50 px-2.5 py-0.5 text-[11px] font-bold text-amber-200"
                >
                  🔥 {streak.streakDays} {streak.streakDays === 1 ? 'día' : 'días'} · ⏱️ {formatStudyDuration(streak.todaySeconds)} hoy
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono font-bold text-[#e879f9]">
                {temarioSummary.done}/{temarioSummary.total} ({temarioSummary.pct}%)
              </span></div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#221c35]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#e879f9] transition-all duration-300"
                style={{ width: `${temarioSummary.pct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
            <button
              type="button"
              disabled={selectedWeekIdx <= 0}
              onClick={() => setSelectedWeekIdx((w) => Math.max(0, w - 1))}
              className="rounded-xl border border-[#3b285c] bg-[#1e1830] px-2.5 py-1.5 text-xs font-bold text-[#f5d0fe] hover:border-[#e879f9] disabled:opacity-40"
            >
              ← Anterior
            </button>

            <select
              aria-label="Seleccionar semana"
              value={selectedWeekIdx}
              onChange={(e) => {
                const nextW = Number(e.target.value);
                setSelectedWeekIdx(nextW);
              }}
              className="rounded-xl border border-[#3b285c] bg-[#1e1830] px-2.5 py-1.5 text-[11px] font-bold text-white"
            >
              {allWeekSummaries.map((ws) => {
                const locked = false;
                return (
                  <option key={ws.weekIdx} value={ws.weekIdx} disabled={locked}>
                    {locked ? `🔒 Semana ${ws.weekNumber} · Temas ${ws.stemSteps[0]?.step ?? 1} al ${ws.stemSteps[ws.stemSteps.length - 1]?.step ?? 1}` : `Semana ${ws.weekNumber} · Temas ${ws.stemSteps[0]?.step ?? 1} al ${ws.stemSteps[ws.stemSteps.length - 1]?.step ?? 1}`}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              disabled={selectedWeekIdx >= TOTAL_SCHEDULE_WEEKS - 1}
              onClick={() => setSelectedWeekIdx((w) => Math.min(TOTAL_SCHEDULE_WEEKS - 1, w + 1))}
              title={selectedWeekIdx >= maxUnlockedWeekIdx ? 'Aprueba todos los temas de esta semana para desbloquear la siguiente' : 'Ir a la siguiente semana'}
              className="rounded-xl border border-[#3b285c] bg-[#1e1830] px-2.5 py-1.5 text-xs font-bold text-[#f5d0fe] hover:border-[#e879f9] disabled:opacity-40"
            >
              Siguiente →
            </button>

            {selectedWeekIdx !== currentWeekIdx && (
              <button
                type="button"
                onClick={() => setSelectedWeekIdx(currentWeekIdx)}
                className="rounded-xl bg-[#7c3aed] px-2.5 py-1.5 text-xs font-bold text-white"
              >
                Hoy
              </button>
            )}

            <select
              aria-label="Ir a curso"
              value=""
              onChange={(e) => {
                if (e.target.value !== '') {
                  setSelectedWeekIdx(Number(e.target.value));
                }
              }}
              className="rounded-xl border border-[#3b285c] bg-[#1e1830] px-2.5 py-1.5 text-xs font-bold text-[#c4b5fd]"
            >
              <option value="">Elegir curso...</option>
              {courseJumps.map((cj) => {
                const locked = false;
                return (
                  <option key={cj.id} value={cj.startWeekIdx} disabled={locked}>
                    {locked ? `🔒 ${cj.name}` : cj.name}
                  </option>
                );
              })}
            </select>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!window.confirm('¿Seguro que deseas reiniciar TODO tu progreso al 0% (temas, repeticiones 3/3·5/5·3/3, notas, racha y puntos débiles) tanto aquí como en la nube?')) return;
                  resetAllProgress();
                  window.location.reload();
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/35 px-2.5 text-xs font-bold text-rose-200 transition hover:border-rose-400 hover:bg-rose-900/50 hover:text-white"
                title="Reiniciar todos los porcentajes y progreso a 0%"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar 0%</span>
              </button>
              <button
                type="button"
                onClick={() => { void logoutCloud(); sessionStorage.removeItem('horario_unlocked_v1'); localStorage.removeItem('horario_trusted_device_v1'); setUnlocked(false); }}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#3b285c] bg-[#1e1830] px-2.5 text-xs font-bold text-[#f0abfc] transition hover:border-[#e879f9] hover:bg-[#281f42] hover:text-white"
                title="Bloquear pantalla"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Bloquear</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main 7-Day Interactive Schedule Table */}
      {(() => {
        const weekSteps = Array.from(new Set(Object.values(resolvedSlots).map((s) => s.primaryStep?.step).filter((n): n is number => typeof n === 'number')));
        const weekDoneCount = weekSteps.filter((st) => Boolean(temarioMap[`step_${st}`])).length;
        const firstPending = weekSteps.find((st) => !temarioMap[`step_${st}`]) ?? activeStage.nextStep ?? 1;
        const advice = getLiveCoachAdvice(now, typeof firstPending === "number" ? firstPending : firstPending.step, weekDoneCount, Math.max(1, weekSteps.length));
        const isAdaptedMode = Boolean(dayAdaptation);
          const isRecoverySleep = dayAdaptation?.scenario === 'all_nighter' || dayAdaptation?.scenario === 'unwell';
          return (
            <div
              className={`mb-3 rounded-2xl border px-4 py-3 text-xs shadow-md transition-all ${
                isAdaptedMode
                  ? 'border-amber-400/45 bg-gradient-to-r from-[#231912] via-[#1c1618] to-[#171422]'
                  : 'border-[#3b285c] bg-gradient-to-r from-[#1a142b] to-[#141220]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide ${
                        isAdaptedMode
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                          : 'border-fuchsia-500/40 bg-fuchsia-950/50 text-[#f0abfc]'
                      }`}
                    >
                      {advice.badge}
                    </span>
                    {isAdaptedMode && (
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-amber-300/75">
                        · Modo adaptativo en vivo
                      </span>
                    )}
                  </div>
                  <p className="text-[12.5px] font-semibold leading-snug text-[#f4f3f8]">
                    {advice.headline}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!isRecoverySleep && advice.actionStep && (
                    <button
                      type="button"
                      onClick={() => setModal({ kind: 'topic', step: advice.actionStep! })}
                      className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-3.5 py-1.5 text-[11.5px] font-extrabold text-white shadow-sm transition hover:brightness-110"
                    >
                      {advice.actionLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      <ScheduleGrid
        activeJsDay={activeSlot.jsDay}
        activeColIndex={activeSlot.colIndex}
        activeRowStart={activeSlot.activeRowStart}
        isCurrentWeek={selectedWeekIdx === currentWeekIdx || selectedWeekIdx === 0}
        dayDates={weekSummary.dayDates}
        resolvedSlots={resolvedSlots}
        dayAdaptation={dayAdaptation}
        onSelectStudyBlock={handleSelectStudyBlock}
      />

      {/* Bottom Tips */}
      <section className="mt-3.5 grid grid-cols-1 gap-1.5 md:grid-cols-3">
        {PISCO_TIPS.map((tip) => (
          <div
            key={tip.title}
            className="rounded-xl border border-[#2c263d] bg-[#15141e] px-3.5 py-2.5 text-xs leading-relaxed text-[#a19bb5]"
          >
            <strong className="font-extrabold text-[#e879f9]">{tip.title}</strong> {tip.body}
          </div>
        ))}
      </section>

      {/* Modals */}
      <ModalShell
        open={modal.kind !== 'none'}
        title={modalTitle}
        onClose={() => { try { localStorage.removeItem('horario_last_studio_v1'); } catch {} lsSet('horario_last_studio_v1', null); setModal({ kind: 'none' }); }}
        wide={
          modal.kind === 'stats' ||
          modal.kind === 'plan' ||
          modal.kind === 'temario' ||
          modal.kind === 'topic'
        }
      >
        {modal.kind === 'topic' && (
          <TopicStudioModal
            step={modal.step}
            initialTab={modal.initialTab}
            slotContext={
              modal.slotMeta && resolvedSlots[modal.slotMeta.slotKey]
                ? {
                    dayName: modal.slotMeta.dayName,
                    timeLabel: modal.slotMeta.timeLabel,
                    slot: resolvedSlots[modal.slotMeta.slotKey],
                  }
                : undefined
            }
            temarioMap={temarioMap}
            topicStudyState={topicStudyState}
            pinMap={pinMap}
            onSelectStep={(nextStep) =>
              setModal((prev) => (prev.kind === 'topic' ? { ...prev, step: nextStep } : prev))
            }
            onToggleTemario={handleToggleTemario}
            onUpdateTopicProgress={handleUpdateTopicProgress}
            onPinSlot={handlePinSlot}
            onUnpinSlot={handleUnpinSlot}
            onAddLog={handleAddLog}
            onOpenClassicInteractive={handleOpenClassicInteractive} readOnly={selectedWeekIdx > maxUnlockedWeekIdx}
          />
        )}
        {modal.kind === 'repaso' && (
          <div className="space-y-3">
            <p className="text-xs text-[#a19bb5]">
              Temas programados para repasar hoy según tu curva espaciada (1, 3, 7, 14 y 30 días).
            </p>
            {dueTemarioSteps.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {dueTemarioSteps.map((stItem) => (
                  <button
                    key={stItem.step}
                    type="button"
                    onClick={() =>
                      setModal({ kind: 'topic', step: stItem.step, initialTab: 'repasar' })
                    }
                    className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-3.5 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
                  >
                    <div className="font-mono-tabular text-xs font-bold text-[#c4b5fd]">
                      {stItem.emoji} #{stItem.step} · {stItem.stageName}
                    </div>
                    <div className="mt-1 font-extrabold text-[#f5d0fe]">{stItem.title}</div>
                  </button>
                ))}
              </div>
            )}
            {dueTemas.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {dueTemas.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setModal({
                        kind: 'ruta',
                        temaId: id,
                        initialView: 'repaso',
                        title: '🔁 Repaso de hoy',
                      })
                    }
                    className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-3.5 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
                  >
                    <div className="font-extrabold text-[#f5d0fe]">
                      {TEMAS_META[id].emoji} {TEMAS_META[id].name}
                    </div>
                    <div className="mt-1 text-xs text-[#a19bb5]">{TEMAS_META[id].curso}</div>
                  </button>
                ))}
              </div>
            )}
            {totalDueCount === 0 && (
              <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-5 text-center">
                <p className="font-extrabold text-[#86efac]">✔ No tienes repasos pendientes hoy</p>
              </div>
            )}
          </div>
        )}
        {modal.kind === 'ruta' && (
          <RutaModal
            initialView={modal.initialView}
            temaId={modal.temaId}
            rutaState={rutaState}
            onUpdateRuta={handleUpdateRuta}
            onAddLog={handleAddLog}
          />
        )}
        {modal.kind === 'course' && (
          <CourseModal
            courseType={modal.courseType}
            progress={studyProgress}
            onCompleteStage={handleCompleteCourseStage}
          />
        )}
        {modal.kind === 'weekly' && (
          <WeeklyTestModal
            initialMode={modal.initialMode}
            satScores={satScores}
            onSaveScore={handleSaveSatScore}
            weekIdx={selectedWeekIdx} readOnly={selectedWeekIdx > maxUnlockedWeekIdx}
            onApproveWeek={(steps: number[]) => steps.forEach((st) => handleToggleTemario(`step_${st}`, true))}
          />
        )}
        {modal.kind === 'basic' && <BasicLessonModal cellTitle={modal.cellTitle} />}
        {modal.kind === 'temario' && (
          <TemarioModal
            checkedMap={temarioMap}
            topicStudyState={topicStudyState}
            onToggleTopic={(k) => handleToggleTemario(k)}
            onOpenTopic={(stepNum) =>
              setModal({ kind: 'topic', step: stepNum, initialTab: 'estudiar' })
            }
          />
        )}
        {false && modal.kind === 'plan' && (
          <PlanModal checkedMap={planMap} onToggleGoal={handleTogglePlan} />
        )}
        {modal.kind === 'stats' && (
          <StatsModal
            log={logEntries}
            rutaState={rutaState}
            topicStudyState={topicStudyState}
            satScores={satScores}
            temarioDone={temarioSummary.done}
            temarioTotal={temarioSummary.total}
            onReloadData={reloadAllFromStorage}
            onDownloadHtml={handleDownloadHtml}
          />
        )}
      </ModalShell>
      <DayAdapterModal
        open={showDayAdapter}
        current={dayAdaptation}
        onClose={() => setShowDayAdapter(false)}
        onChanged={(next) => setDayAdaptation(next)}
      />
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => {
            setDownloadToast('☁️ Sesión iniciada y progreso respaldado');
            window.setTimeout(() => setDownloadToast(null), 3000);
          }}
        />
      )}    </div>
  );
}
















































































































