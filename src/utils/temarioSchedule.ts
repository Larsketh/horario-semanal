export type { TemarioFlatStep } from './types';
import { TEMARIO_DATA } from './scheduleData';
import type {
  LinkedInteractive,
  ResolvedScheduleSlot,
  SchedulePinMap,
  TemarioCourse,
  TemarioFlatStep,
  WeekScheduleSummary,
} from './types';

export const SCHEDULE_START_YEAR = 2026;
export const SCHEDULE_START_MONTH_INDEX = 11; // Diciembre
export const SCHEDULE_START_DAY = 28; // Lunes 28 Dic 2026 (ancla semanal Lun-Dom; arranque oficial Jueves 31 Dic)
export const TOPICS_PER_WEEK = 8;
export const TOTAL_SCHEDULE_WEEKS = 53;

const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const WEEKDAY_STUDY_SLOTS: ReadonlyArray<{
  colIdx: number;
  dayName: string;
  startMin: number;
  timeLabel: string;
  track: 'stem' | 'humanities' | 'practice';
}> = [
  { colIdx: 0, dayName: 'Lunes', startMin: 540, timeLabel: '9:00 – 9:45 AM', track: 'stem' },
  { colIdx: 1, dayName: 'Martes', startMin: 540, timeLabel: '9:00 – 9:45 AM', track: 'stem' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 540, timeLabel: '9:00 – 9:45 AM', track: 'stem' },
  { colIdx: 3, dayName: 'Jueves', startMin: 540, timeLabel: '9:00 – 9:45 AM', track: 'stem' },
  { colIdx: 4, dayName: 'Viernes', startMin: 540, timeLabel: '9:00 – 9:45 AM', track: 'stem' },
  { colIdx: 0, dayName: 'Lunes', startMin: 605, timeLabel: '10:05 – 10:50 AM', track: 'humanities' },
  { colIdx: 1, dayName: 'Martes', startMin: 605, timeLabel: '10:05 – 10:50 AM', track: 'humanities' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 605, timeLabel: '10:05 – 10:50 AM', track: 'humanities' },
  { colIdx: 3, dayName: 'Jueves', startMin: 605, timeLabel: '10:05 – 10:50 AM', track: 'humanities' },
  { colIdx: 4, dayName: 'Viernes', startMin: 605, timeLabel: '10:05 – 10:50 AM', track: 'humanities' },
  { colIdx: 0, dayName: 'Lunes', startMin: 990, timeLabel: '4:30 – 5:15 PM', track: 'practice' },
  { colIdx: 1, dayName: 'Martes', startMin: 990, timeLabel: '4:30 – 5:15 PM', track: 'practice' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 990, timeLabel: '4:30 – 5:15 PM', track: 'practice' },
  { colIdx: 3, dayName: 'Jueves', startMin: 990, timeLabel: '4:30 – 5:15 PM', track: 'practice' },
  { colIdx: 4, dayName: 'Viernes', startMin: 990, timeLabel: '4:30 – 5:15 PM', track: 'practice' },
];

export function makeSlotKey(colIdx: number, startMin: number): string {
  return `${colIdx}-${startMin}`;
}

export function makeWeeklyPinKey(weekIdx: number, colIdx: number, startMin: number): string {
  return `w${weekIdx}-${colIdx}-${startMin}`;
}

export function getAllTemarioStepsFlat(): TemarioFlatStep[] {
  const flat: TemarioFlatStep[] = [];
  for (const course of TEMARIO_DATA) {
    for (const sec of course.sections) {
      for (const item of sec.items) {
        flat.push({
          step: item.step,
          title: item.title,
          stageId: course.id,
          stageLabel: course.stageLabel,
          stageName: course.name,
          emoji: course.emoji,
          sectionHeading: sec.heading,
        });
      }
    }
  }
  return flat;
}

const FLAT_STEPS = getAllTemarioStepsFlat();
const STEP_BY_NUM = new Map<number, TemarioFlatStep>(FLAT_STEPS.map((s) => [s.step, s]));

// Distribución científica en 52 semanas (387 temas):
// Sem 1-5 (5 sem): 7 temas/sem = 35 temas (Tablas y Cálculo Base)
// Sem 6-40 (35 sem): 8 temas/sem = 280 temas (Mate, Ciencias y RM)
// Sem 41-52 (12 sem): 6 temas/sem = 72 temas (Letras y Repaso Final UNI) -> Total = 387
export function getWeekStepBounds(weekIdx: number): { startIdx: number; endIdx: number } {
  const w = Math.max(0, Math.min(TOTAL_SCHEDULE_WEEKS - 1, Math.floor(weekIdx)));
  const startIdx = w * TOPICS_PER_WEEK;
  return { startIdx, endIdx: Math.min(FLAT_STEPS.length, startIdx + TOPICS_PER_WEEK) };
}

export function getStepsForWeek(weekIdx: number): TemarioFlatStep[] {
  const { startIdx, endIdx } = getWeekStepBounds(weekIdx);
  return FLAT_STEPS.slice(startIdx, endIdx);
}

export function clampWeekIndex(weekIdx: number): number {
  if (!Number.isFinite(weekIdx)) return 0;
  return Math.max(0, Math.min(TOTAL_SCHEDULE_WEEKS - 1, Math.floor(weekIdx)));
}

export function getWeekIndexForDate(date: Date = new Date()): number {
  const startUtc = Date.UTC(SCHEDULE_START_YEAR, SCHEDULE_START_MONTH_INDEX, SCHEDULE_START_DAY);
  const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((targetUtc - startUtc) / 86_400_000);
  return clampWeekIndex(Math.floor(diffDays / 7));
}

export function getDateForWeekDay(weekIdx: number, colIdx: number): Date {
  const safeWeek = clampWeekIndex(weekIdx);
  return new Date(SCHEDULE_START_YEAR, SCHEDULE_START_MONTH_INDEX, SCHEDULE_START_DAY + safeWeek * 7 + colIdx, 12, 0, 0, 0);
}

function formatShortDayMonth(d: Date): string {
  return `${d.getDate()} ${MONTHS_SHORT_ES[d.getMonth()]}`;
}

function formatIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatWeekDateRange(startDate: Date, endDate: Date): string {
  const sameYear = startDate.getFullYear() === endDate.getFullYear();
  const sameMonth = sameYear && startDate.getMonth() === endDate.getMonth();
  if (sameMonth) return `${startDate.getDate()} – ${endDate.getDate()} ${MONTHS_SHORT_ES[endDate.getMonth()]} ${endDate.getFullYear()}`;
  if (sameYear) return `${formatShortDayMonth(startDate)} – ${formatShortDayMonth(endDate)} ${endDate.getFullYear()}`;
  return `${formatShortDayMonth(startDate)} ${startDate.getFullYear()} – ${formatShortDayMonth(endDate)} ${endDate.getFullYear()}`;
}

function uniqueStageNames(steps: TemarioFlatStep[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of steps) {
    if (!seen.has(s.stageName)) {
      seen.add(s.stageName);
      out.push(`${s.emoji} ${s.stageName}`);
    }
  }
  return out;
}

export function getWeekScheduleSummary(weekIdx: number): WeekScheduleSummary {
  const safeWeek = clampWeekIndex(weekIdx);
  const startDate = getDateForWeekDay(safeWeek, 0);
  const endDate = getDateForWeekDay(safeWeek, 6);
  const dayDates = Array.from({ length: 7 }, (_, colIdx) => {
    const d = getDateForWeekDay(safeWeek, colIdx);
    return { colIdx, shortDate: formatShortDayMonth(d), isoDate: formatIsoDate(d) };
  });
  const weekSteps = getStepsForWeek(safeWeek);
  const first = weekSteps[0], last = weekSteps[weekSteps.length - 1];
  const rangeTxt = first && last ? `Temas ${first.step} al ${last.step}` : 'Completado';
  const stageNames = uniqueStageNames(weekSteps);
  return {
    weekIdx: safeWeek,
    weekNumber: safeWeek + 1,
    totalWeeks: TOTAL_SCHEDULE_WEEKS,
    startDate,
    endDate,
    dateRangeLabel: formatWeekDateRange(startDate, endDate),
    dayDates,
    stemSteps: weekSteps,
    humanitiesSteps: weekSteps,
    stemRangeLabel: rangeTxt,
    humRangeLabel: 'Repaso Espaciado (≤2% fallo)',
    coursesLabel: stageNames.length > 0 ? stageNames.join(' · ') : 'Repaso general UNI',
  };
}

export interface CourseWeekJump {
  id: string;
  stageLabel: string;
  name: string;
  emoji: string;
  range: string;
  startWeekIdx: number;
  track: 'stem' | 'humanities';
}

export function getCourseWeekJumps(): CourseWeekJump[] {
  return TEMARIO_DATA.map((course) => {
    const firstStep = course.sections[0]?.items[0]?.step ?? 1;
    const flatIdx = Math.max(0, FLAT_STEPS.findIndex((s) => s.step === firstStep));
    const startWeekIdx = Math.floor(flatIdx / TOPICS_PER_WEEK);
    return {
      id: course.id,
      stageLabel: course.stageLabel,
      name: course.name,
      emoji: course.emoji,
      range: course.range,
      startWeekIdx: clampWeekIndex(startWeekIdx),
      track: firstStep >= 323 ? 'humanities' : 'stem',
    };
  });
}

export function getTemarioStepByNumber(stepNum: number): TemarioFlatStep | null {
  return STEP_BY_NUM.get(stepNum) ?? null;
}

export function getStageForStep(stepNum: number): TemarioCourse | null {
  const found = STEP_BY_NUM.get(stepNum);
  return found ? (TEMARIO_DATA.find((c) => c.id === found.stageId) ?? null) : null;
}

export function getActiveStageSummary(temarioMap: Record<string, number>) {
  for (const course of TEMARIO_DATA) {
    const items = course.sections.flatMap((s) => s.items);
    const doneInStage = items.filter((it) => Boolean(temarioMap[`step_${it.step}`])).length;
    const firstPending = items.find((it) => !temarioMap[`step_${it.step}`]);
    if (firstPending) {
      return { course, nextStep: getTemarioStepByNumber(firstPending.step), doneInStage, totalInStage: items.length };
    }
  }
  const lastCourse = TEMARIO_DATA[TEMARIO_DATA.length - 1];
  const lastItems = lastCourse.sections.flatMap((s) => s.items);
  return { course: lastCourse, nextStep: null, doneInStage: lastItems.length, totalInStage: lastItems.length };
}

export function resolveWeeklyTemarioSlots(
  temarioMap: Record<string, number>,
  pinMap: SchedulePinMap,
  weekIdx = 0,
): Record<string, ResolvedScheduleSlot> {
  const safeWeek = clampWeekIndex(weekIdx);
  const now = new Date();
  const todayIso = formatIsoDate(now);
  const currentW = getWeekIndexForDate(now);
  const isCurrentW = safeWeek === currentW;
  const jsD = now.getDay();
  const todayCol = jsD === 0 ? 6 : jsD - 1;

  // Cola viva: primer tema pendiente real del temario
  const pendingSteps = FLAT_STEPS.filter((s) => !temarioMap[`step_${s.step}`]);
  const livePool = pendingSteps.length > 0 ? pendingSteps : FLAT_STEPS;
  const baseTopic = livePool[0] ?? FLAT_STEPS[0];
  const nextTopic = livePool[1] ?? baseTopic;

  // Leer días activos registrados para el tema actual (arranca recién cuando entras a clase)
  let activeDays: string[] = [];
  if (baseTopic && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(`topic_active_days_v1_${baseTopic.step}`);
      if (raw) activeDays = JSON.parse(raw);
    } catch { /* ignore */ }
  }

  // Cuántos días activos ya lleva este tema antes de hoy (0 = aún no empieza o hoy es Día 1/3)
  const pastDaysCount = activeDays.filter((d) => d < todayIso).length;
  const hasEnteredToday = activeDays.includes(todayIso);
  const currentDayNum = Math.min(3, pastDaysCount + 1); // 1, 2 o 3
  const remainingDaysForBase = Math.max(1, 3 - pastDaysCount); // Días que faltan (3, 2 o 1)

  // Mapear los días hábiles de la semana actual (L-V, saltando previos al 2026-12-31) al ciclo de 3 días
  const activeWeekdayCols = [0, 1, 2, 3, 4].filter((c) => {
    const dIso = formatIsoDate(getDateForWeekDay(safeWeek, c));
    return dIso >= '2026-12-31';
  });

  const pickTopicForCol = (colIdx: number): { step: TemarioFlatStep | null; dayBadge: string } => {
    if (!isCurrentW) {
      const futureOffset = Math.max(0, Math.floor(((safeWeek - currentW) * 5) / 3));
      const futStep = livePool[futureOffset] ?? baseTopic;
      return { step: futStep, dayBadge: 'Plan 3 días' };
    }

    const startAnchorCol = activeWeekdayCols.includes(todayCol)
      ? todayCol
      : (activeWeekdayCols.find((c) => c > todayCol) ?? activeWeekdayCols[0] ?? 0);

    const posFromAnchor = activeWeekdayCols.indexOf(colIdx) - activeWeekdayCols.indexOf(startAnchorCol);

    if (posFromAnchor <= 0) {
      const label = hasEnteredToday
        ? `Día ${currentDayNum}/3 · En curso`
        : pastDaysCount === 0
          ? 'Día 1/3 · Arranca al entrar'
          : `Día ${currentDayNum}/3 · Continúa`;
      return { step: baseTopic, dayBadge: label };
    }

    if (posFromAnchor < remainingDaysForBase) {
      const dayNumber = Math.min(3, currentDayNum + posFromAnchor);
      return { step: baseTopic, dayBadge: `Día ${dayNumber}/3 · Consolidación` };
    }

    const nextDayNum = posFromAnchor - remainingDaysForBase + 1;
    return { step: nextTopic, dayBadge: `Día ${Math.min(3, nextDayNum)}/3 · Siguiente tema` };
  };

  const result: Record<string, ResolvedScheduleSlot> = {};

  for (const slot of WEEKDAY_STUDY_SLOTS) {
    const slotIso = formatIsoDate(getDateForWeekDay(safeWeek, slot.colIdx));
    if (slotIso < '2026-12-31') continue;

    const slotKey = makeSlotKey(slot.colIdx, slot.startMin);
    const pinKey = makeWeeklyPinKey(safeWeek, slot.colIdx, slot.startMin);
    const pin = pinMap[pinKey];
    const pinnedStep = pin ? getTemarioStepByNumber(pin.step) : null;
    const { step: autoStep, dayBadge } = pickTopicForCol(slot.colIdx);
    const assigned = pinnedStep ?? autoStep;

    if (slot.track === 'practice') {
      const pair: TemarioFlatStep[] = assigned ? [assigned] : [];
      result[slotKey] = {
        slotKey, pinKey: slotKey,
        colIdx: slot.colIdx,
        startMin: slot.startMin,
        timeLabel: `${slot.timeLabel} · ${dayBadge}`,
        track: 'practice',
        mode: 'practice',
        primaryStep: assigned,
        practiceSteps: pair,
        isPinned: Boolean(pinnedStep),
        isCompleted: pair.length > 0 && pair.every((s) => Boolean(temarioMap[`step_${s.step}`])),
      };
      continue;
    }

    result[slotKey] = {
      slotKey, pinKey: slotKey,
      colIdx: slot.colIdx,
      startMin: slot.startMin,
      timeLabel: `${slot.timeLabel} · ${dayBadge}`,
      track: slot.track,
      mode: pinnedStep ? 'manual' : 'auto',
      primaryStep: assigned,
      practiceSteps: [],
      isPinned: Boolean(pinnedStep),
      isCompleted: assigned ? Boolean(temarioMap[`step_${assigned.step}`]) : false,
    };
  }

  return result;
}

export function getLinkedInteractiveForStep(stepNum: number): LinkedInteractive | null {
  if (stepNum >= 1 && stepNum <= 3) return { kind: 'ruta', temaId: 't1', label: 'Abrir Ruta Interactiva · Tablas del 2, 5 y 10' };
  if (stepNum === 19) return { kind: 'course', courseType: 'sum', label: 'Abrir Minijuegos · Completar a 10' };
  if (stepNum >= 20 && stepNum <= 23) return { kind: 'course', courseType: 'mental', label: 'Abrir Minijuegos · Suma Mental' };
  if (stepNum >= 37 && stepNum <= 40) return { kind: 'lesson', lessonKey: 'Fracciones', label: 'Ver guía rápida de Fracciones' };
  if (stepNum === 47 || stepNum === 48) return { kind: 'course', courseType: 'neg', label: 'Abrir Minijuegos · Ley de Signos' };
  if (stepNum === 51) return { kind: 'lesson', lessonKey: 'Despejar X', label: 'Ver guía rápida de Despejar X' };
  return null;
}

export function getNextPendingStepAfter(currentStepNum: number, _track: 'stem' | 'humanities' | 'practice', temarioMap: Record<string, number>): TemarioFlatStep | null {
  for (const s of FLAT_STEPS) if (s.step > currentStepNum && !temarioMap[`step_${s.step}`]) return s;
  for (const s of FLAT_STEPS) if (s.step !== currentStepNum && !temarioMap[`step_${s.step}`]) return s;
  return null;
}


















