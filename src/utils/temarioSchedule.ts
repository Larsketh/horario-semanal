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
export const SCHEDULE_START_DAY = 14; // Lunes 14 de diciembre de 2026
export const TOTAL_SCHEDULE_WEEKS = 52; // 1 Año exacto científico

const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const WEEKDAY_STUDY_SLOTS: ReadonlyArray<{
  colIdx: number;
  dayName: string;
  startMin: number;
  timeLabel: string;
  track: 'stem' | 'humanities' | 'practice';
}> = [
  { colIdx: 0, dayName: 'Lunes', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 1, dayName: 'Martes', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 3, dayName: 'Jueves', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 4, dayName: 'Viernes', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 0, dayName: 'Lunes', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 1, dayName: 'Martes', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 3, dayName: 'Jueves', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 4, dayName: 'Viernes', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 0, dayName: 'Lunes', startMin: 975, timeLabel: '4:15 – 5:00 PM', track: 'practice' },
  { colIdx: 1, dayName: 'Martes', startMin: 975, timeLabel: '4:15 – 5:00 PM', track: 'practice' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 975, timeLabel: '4:15 – 5:00 PM', track: 'practice' },
  { colIdx: 3, dayName: 'Jueves', startMin: 975, timeLabel: '4:15 – 5:00 PM', track: 'practice' },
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
  let startIdx = 0;
  let count = 7;
  if (w < 5) {
    startIdx = w * 7;
    count = 7;
  } else if (w < 40) {
    startIdx = 35 + (w - 5) * 8;
    count = 8;
  } else {
    startIdx = 315 + (w - 40) * 6;
    count = 6;
  }
  return { startIdx, endIdx: Math.min(FLAT_STEPS.length, startIdx + count) };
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
  const rangeTxt = first && last ? `#${first.step}–#${last.step} (${weekSteps.length} temas)` : 'Completado';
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
    const startWeekIdx = flatIdx < 35 ? Math.floor(flatIdx / 7) : flatIdx < 315 ? 5 + Math.floor((flatIdx - 35) / 8) : 40 + Math.floor((flatIdx - 315) / 6);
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
  const { startIdx } = getWeekStepBounds(safeWeek);
  const weekSteps = getStepsForWeek(safeWeek);
  const result: Record<string, ResolvedScheduleSlot> = {};

  for (const slot of WEEKDAY_STUDY_SLOTS) {
    if (slot.track === 'practice') continue;
    const slotKey = makeSlotKey(slot.colIdx, slot.startMin);
    const pinKey = makeWeeklyPinKey(safeWeek, slot.colIdx, slot.startMin);
    const pin = pinMap[pinKey];
    const pinnedStep = pin ? getTemarioStepByNumber(pin.step) : null;
    if (pinnedStep) {
      result[slotKey] = {
        slotKey, pinKey, colIdx: slot.colIdx, startMin: slot.startMin, track: slot.track,
        mode: 'manual', primaryStep: pinnedStep, practiceSteps: [], isCompleted: Boolean(temarioMap[`step_${pinnedStep.step}`]),
      };
      continue;
    }

    // Lunes-Jueves (col 0..3): 8:00 AM toma idx 0..3, 9:05 AM toma idx 4..7; Viernes (col 4): consolida los primeros 2 temas de la semana
    const localIdx = slot.colIdx < 4
      ? (slot.startMin === 480 ? slot.colIdx : 4 + slot.colIdx)
      : (slot.startMin === 480 ? 0 : Math.min(1, weekSteps.length - 1));
    const picked = weekSteps[localIdx] ?? weekSteps[weekSteps.length - 1] ?? null;

    result[slotKey] = {
      slotKey, pinKey, colIdx: slot.colIdx, startMin: slot.startMin, track: slot.track,
      mode: picked ? 'auto' : 'completed', completedTrack: picked ? undefined : slot.track,
      primaryStep: picked, practiceSteps: [], isCompleted: picked ? Boolean(temarioMap[`step_${picked.step}`]) : true,
    };
  }

  // Bloque 4:15 PM: Recuperación activa de hoy + Repaso espaciado (Ebbinghaus: -2 días, -7 días, -21 días)
  for (const slot of WEEKDAY_STUDY_SLOTS) {
    if (slot.track !== 'practice') continue;
    const slotKey = makeSlotKey(slot.colIdx, slot.startMin);
    const pinKey = makeWeeklyPinKey(safeWeek, slot.colIdx, slot.startMin);
    const pin = pinMap[pinKey];
    const pinnedStep = pin ? getTemarioStepByNumber(pin.step) : null;
    if (pinnedStep) {
      result[slotKey] = {
        slotKey, pinKey, colIdx: slot.colIdx, startMin: slot.startMin, track: 'practice',
        mode: 'manual', primaryStep: pinnedStep, practiceSteps: [], isCompleted: Boolean(temarioMap[`step_${pinnedStep.step}`]),
      };
      continue;
    }

    const todayA = result[makeSlotKey(slot.colIdx, 480)]?.primaryStep ?? null;
    const todayB = result[makeSlotKey(slot.colIdx, 545)]?.primaryStep ?? null;
    const spacedLag = slot.colIdx === 0 ? 7 : slot.colIdx === 1 ? 2 : slot.colIdx === 2 ? 14 : 28;
    const spacedReview = startIdx - spacedLag >= 0 ? FLAT_STEPS[startIdx - spacedLag] : null;
    const practiceSteps = [todayA, todayB, spacedReview].filter(
      (s, idx, arr): s is TemarioFlatStep => s !== null && arr.findIndex((x) => x?.step === s.step) === idx,
    );

    result[slotKey] = {
      slotKey, pinKey, colIdx: slot.colIdx, startMin: slot.startMin, track: 'practice',
      mode: practiceSteps.length > 0 ? 'practice' : 'completed',
      primaryStep: practiceSteps[0] ?? null, practiceSteps,
      isCompleted: practiceSteps.length === 0 || practiceSteps.every((s) => Boolean(temarioMap[`step_${s.step}`])),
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
