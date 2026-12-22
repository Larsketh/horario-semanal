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
export const SCHEDULE_START_MONTH_INDEX = 11; // Diciembre (0-indexado)
export const SCHEDULE_START_DAY = 14; // Lunes 14 de diciembre de 2026

const MONTHS_SHORT_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export const WEEKDAY_STUDY_SLOTS: ReadonlyArray<{
  colIdx: number;
  dayName: string;
  startMin: number;
  timeLabel: string;
  track: 'stem' | 'humanities' | 'practice';
}> = [
  // 8:00 - 8:45 AM (Lunes a Viernes -> Matemática y Ciencias, Pasos 1-279)
  { colIdx: 0, dayName: 'Lunes', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 1, dayName: 'Martes', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 3, dayName: 'Jueves', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  { colIdx: 4, dayName: 'Viernes', startMin: 480, timeLabel: '8:00 – 8:45 AM', track: 'stem' },
  // 9:05 - 9:50 AM (Lunes a Viernes -> Aptitud Verbal y Letras, Pasos 280-350)
  { colIdx: 0, dayName: 'Lunes', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 1, dayName: 'Martes', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 2, dayName: 'Miércoles', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 3, dayName: 'Jueves', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  { colIdx: 4, dayName: 'Viernes', startMin: 545, timeLabel: '9:05 – 9:50 AM', track: 'humanities' },
  // 4:15 - 5:00 PM (Lunes a Jueves -> Práctica y Refuerzo del Día)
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
const STEM_STEPS = FLAT_STEPS.filter((s) => s.step >= 1 && s.step <= 322);
const HUMANITIES_STEPS = FLAT_STEPS.filter((s) => s.step >= 323);

export const TOTAL_SCHEDULE_WEEKS = Math.max(
  Math.ceil(STEM_STEPS.length / 5),
  Math.ceil(HUMANITIES_STEPS.length / 5),
);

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
  return new Date(
    SCHEDULE_START_YEAR,
    SCHEDULE_START_MONTH_INDEX,
    SCHEDULE_START_DAY + safeWeek * 7 + colIdx,
    12,
    0,
    0,
    0,
  );
}

function formatShortDayMonth(d: Date): string {
  return `${d.getDate()} ${MONTHS_SHORT_ES[d.getMonth()]}`;
}

function formatIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatWeekDateRange(startDate: Date, endDate: Date): string {
  const sameYear = startDate.getFullYear() === endDate.getFullYear();
  const sameMonth = sameYear && startDate.getMonth() === endDate.getMonth();
  if (sameMonth) {
    return `${startDate.getDate()} – ${endDate.getDate()} ${MONTHS_SHORT_ES[endDate.getMonth()]} ${endDate.getFullYear()}`;
  }
  if (sameYear) {
    return `${formatShortDayMonth(startDate)} – ${formatShortDayMonth(endDate)} ${endDate.getFullYear()}`;
  }
  return `${formatShortDayMonth(startDate)} ${startDate.getFullYear()} – ${formatShortDayMonth(endDate)} ${endDate.getFullYear()}`;
}

function summarizeTrackSteps(steps: TemarioFlatStep[], completedText: string): string {
  if (steps.length === 0) return completedText;
  const first = steps[0];
  const last = steps[steps.length - 1];
  return first.step === last.step ? `#${first.step}` : `#${first.step}–#${last.step}`;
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
    return {
      colIdx,
      shortDate: formatShortDayMonth(d),
      isoDate: formatIsoDate(d),
    };
  });

  const stemSteps = STEM_STEPS.slice(safeWeek * 5, safeWeek * 5 + 5);
  const humanitiesSteps = HUMANITIES_STEPS.slice(safeWeek * 5, safeWeek * 5 + 5);
  const stemRangeLabel = summarizeTrackSteps(stemSteps, 'Completado (#279)');
  const humRangeLabel = summarizeTrackSteps(humanitiesSteps, 'Completado (#350)');

  const stageNames = uniqueStageNames([...stemSteps, ...humanitiesSteps]);
  const coursesLabel = stageNames.length > 0 ? stageNames.join(' · ') : 'Repaso general UNI';

  return {
    weekIdx: safeWeek,
    weekNumber: safeWeek + 1,
    totalWeeks: TOTAL_SCHEDULE_WEEKS,
    startDate,
    endDate,
    dateRangeLabel: formatWeekDateRange(startDate, endDate),
    dayDates,
    stemSteps,
    humanitiesSteps,
    stemRangeLabel,
    humRangeLabel,
    coursesLabel,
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
    const isHum = firstStep >= 323;
    const list = isHum ? HUMANITIES_STEPS : STEM_STEPS;
    const idx = Math.max(
      0,
      list.findIndex((s) => s.step === firstStep),
    );
    return {
      id: course.id,
      stageLabel: course.stageLabel,
      name: course.name,
      emoji: course.emoji,
      range: course.range,
      startWeekIdx: Math.floor(idx / 5),
      track: isHum ? 'humanities' : 'stem',
    };
  });
}

export function getTemarioStepByNumber(stepNum: number): TemarioFlatStep | null {
  return STEP_BY_NUM.get(stepNum) ?? null;
}

export function getStageForStep(stepNum: number): TemarioCourse | null {
  const found = STEP_BY_NUM.get(stepNum);
  if (!found) return null;
  return TEMARIO_DATA.find((c) => c.id === found.stageId) ?? null;
}

export function getActiveStageSummary(
  temarioMap: Record<string, number>,
): { course: TemarioCourse; nextStep: TemarioFlatStep | null; doneInStage: number; totalInStage: number } {
  for (const course of TEMARIO_DATA) {
    const items = course.sections.flatMap((s) => s.items);
    const doneInStage = items.filter((it) => Boolean(temarioMap[`step_${it.step}`])).length;
    const firstPending = items.find((it) => !temarioMap[`step_${it.step}`]);
    if (firstPending) {
      return {
        course,
        nextStep: getTemarioStepByNumber(firstPending.step),
        doneInStage,
        totalInStage: items.length,
      };
    }
  }
  const lastCourse = TEMARIO_DATA[TEMARIO_DATA.length - 1];
  const lastItems = lastCourse.sections.flatMap((s) => s.items);
  return {
    course: lastCourse,
    nextStep: null,
    doneInStage: lastItems.length,
    totalInStage: lastItems.length,
  };
}

export function resolveWeeklyTemarioSlots(
  temarioMap: Record<string, number>,
  pinMap: SchedulePinMap,
  weekIdx = 0,
): Record<string, ResolvedScheduleSlot> {
  const safeWeek = clampWeekIndex(weekIdx);
  const result: Record<string, ResolvedScheduleSlot> = {};

  const getPinForSlot = (colIdx: number, startMin: number) => {
    const pinKey = makeWeeklyPinKey(safeWeek, colIdx, startMin);
    const pin = pinMap[pinKey];
    return { pinKey, pin };
  };

  // First pass: resolve 8:00 AM (stem 1..279) and 9:05 AM (humanities 280..350) sequentially by week
  for (const slot of WEEKDAY_STUDY_SLOTS) {
    if (slot.track === 'practice') continue;
    const slotKey = makeSlotKey(slot.colIdx, slot.startMin);
    const { pinKey, pin } = getPinForSlot(slot.colIdx, slot.startMin);
    const pinnedStep = pin ? getTemarioStepByNumber(pin.step) : null;

    if (pinnedStep) {
      result[slotKey] = {
        slotKey,
        pinKey,
        colIdx: slot.colIdx,
        startMin: slot.startMin,
        track: slot.track,
        mode: 'manual',
        primaryStep: pinnedStep,
        practiceSteps: [],
        isCompleted: Boolean(temarioMap[`step_${pinnedStep.step}`]),
      };
      continue;
    }

    const daySeq = safeWeek * 5 + slot.colIdx - 1;
    const offset = daySeq >= 0 ? Math.floor(daySeq / 3) : -1;
    const picked =
      offset >= 0
        ? slot.track === 'stem'
          ? (STEM_STEPS[offset] ?? null)
          : (HUMANITIES_STEPS[offset] ?? null)
        : null;

    result[slotKey] = {
      slotKey,
      pinKey,
      colIdx: slot.colIdx,
      startMin: slot.startMin,
      track: slot.track,
      mode: picked ? 'auto' : 'completed',
      completedTrack: picked ? undefined : slot.track,
      primaryStep: picked,
      practiceSteps: [],
      isCompleted: picked ? Boolean(temarioMap[`step_${picked.step}`]) : true,
    };
  }

  // Second pass: resolve 4:15 PM (practice) pairing that day's 8:00 AM and 9:05 AM topics
  for (const slot of WEEKDAY_STUDY_SLOTS) {
    if (slot.track !== 'practice') continue;
    const slotKey = makeSlotKey(slot.colIdx, slot.startMin);
    const { pinKey, pin } = getPinForSlot(slot.colIdx, slot.startMin);
    const pinnedStep = pin ? getTemarioStepByNumber(pin.step) : null;

    if (pinnedStep) {
      result[slotKey] = {
        slotKey,
        pinKey,
        colIdx: slot.colIdx,
        startMin: slot.startMin,
        track: 'practice',
        mode: 'manual',
        primaryStep: pinnedStep,
        practiceSteps: [],
        isCompleted: Boolean(temarioMap[`step_${pinnedStep.step}`]),
      };
      continue;
    }

    const morningStem = result[makeSlotKey(slot.colIdx, 480)]?.primaryStep ?? null;
    const morningHum = result[makeSlotKey(slot.colIdx, 545)]?.primaryStep ?? null;
    const daySeqP = safeWeek * 5 + slot.colIdx - 1; const prevOffset = daySeqP >= 3 ? Math.floor(daySeqP / 3) - 1 : -1;
    const repeatStem = prevOffset >= 0 ? (STEM_STEPS[prevOffset] ?? null) : null;
    const practiceSteps = [morningStem, morningHum, repeatStem].filter(
      (s, idx, arr): s is TemarioFlatStep =>
        s !== null && arr.findIndex((x) => x?.step === s.step) === idx,
    );

    result[slotKey] = {
      slotKey,
      pinKey,
      colIdx: slot.colIdx,
      startMin: slot.startMin,
      track: 'practice',
      mode: practiceSteps.length > 0 ? 'practice' : 'completed',
      completedTrack: practiceSteps.length > 0 ? undefined : 'stem',
      primaryStep: practiceSteps[0] ?? null,
      practiceSteps,
      isCompleted:
        practiceSteps.length === 0 ||
        practiceSteps.every((s) => Boolean(temarioMap[`step_${s.step}`])),
    };
  }

  return result;
}

export function getLinkedInteractiveForStep(stepNum: number): LinkedInteractive | null {
  if (stepNum >= 1 && stepNum <= 3) {
    return {
      kind: 'ruta',
      temaId: 't1',
      label: 'Abrir Ruta Interactiva · Tablas del 2, 5 y 10',
    };
  }
  if (stepNum === 19) {
    return {
      kind: 'course',
      courseType: 'sum',
      label: 'Abrir Minijuegos · Completar a 10',
    };
  }
  if (stepNum >= 20 && stepNum <= 23) {
    return {
      kind: 'course',
      courseType: 'mental',
      label: 'Abrir Minijuegos · Suma Mental',
    };
  }
  if (stepNum >= 37 && stepNum <= 40) {
    return {
      kind: 'lesson',
      lessonKey: 'Fracciones',
      label: 'Ver guía rápida de Fracciones',
    };
  }
  if (stepNum === 47 || stepNum === 48) {
    return {
      kind: 'course',
      courseType: 'neg',
      label: 'Abrir Minijuegos · Ley de Signos',
    };
  }
  if (stepNum === 51) {
    return {
      kind: 'lesson',
      lessonKey: 'Despejar X',
      label: 'Ver guía rápida de Despejar X',
    };
  }
  if (stepNum === 289) {
    return {
      kind: 'lesson',
      lessonKey: 'Idea Principal',
      label: 'Ver guía rápida de Idea Principal',
    };
  }
  if (stepNum === 301 || stepNum === 303) {
    return {
      kind: 'lesson',
      lessonKey: 'Sustantivo y Verbo',
      label: 'Ver guía rápida de Sustantivo y Verbo',
    };
  }
  if (stepNum === 304) {
    return {
      kind: 'lesson',
      lessonKey: 'Adjetivo y Adverbio',
      label: 'Ver guía rápida de Adjetivo y Adverbio',
    };
  }
  if (stepNum === 305) {
    return {
      kind: 'lesson',
      lessonKey: 'Sujeto y Predicado',
      label: 'Ver guía rápida de Sujeto y Predicado',
    };
  }
  return null;
}

export function getNextPendingStepAfter(
  currentStepNum: number,
  track: 'stem' | 'humanities' | 'practice',
  temarioMap: Record<string, number>,
): TemarioFlatStep | null {
  const min = track === 'humanities' ? 323 : 1;
  const max = track === 'humanities' ? 419 : 322;

  for (const s of FLAT_STEPS) {
    if (s.step > currentStepNum && s.step >= min && s.step <= max && !temarioMap[`step_${s.step}`]) {
      return s;
    }
  }
  for (const s of FLAT_STEPS) {
    if (s.step !== currentStepNum && s.step >= min && s.step <= max && !temarioMap[`step_${s.step}`]) {
      return s;
    }
  }
  for (const s of FLAT_STEPS) {
    if (s.step !== currentStepNum && !temarioMap[`step_${s.step}`]) {
      return s;
    }
  }
  return null;
}



