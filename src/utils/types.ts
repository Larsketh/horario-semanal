export type CellTag = 'study' | 'free' | 'exercise' | 'clean' | 'sleep' | 'neutral';

export interface ScheduleCell {
  tag: CellTag;
  emoji: string;
  title: string;
  subtitle?: string;
  isContinuation?: boolean;
}

export interface ScheduleRow {
  startMin: number;
  endMin: number;
  label: string;
  cells: ScheduleCell[];
}

export interface BasicLesson {
  title: string;
  intro: string;
  examples: string[];
  rule: string;
}

export type CourseType = 'sum' | 't2' | 'neg' | 'mental';

export interface CourseStepState {
  g1: boolean;
  g2: boolean;
  ex: boolean;
}

export interface StudyProgressState {
  t2: CourseStepState;
  sum: CourseStepState;
  neg: CourseStepState;
  mental: CourseStepState;
}

export interface SatScoreRecord {
  date: string;
  score: number;
  fails: string[];
}

export type TemaId = 't1';
export type StepKey = 'intro' | 'guiada' | 'revision' | 'crono' | 'juego' | 'test';

export interface StepResult {
  done?: number | boolean;
  stars?: number;
}

export interface SavedError {
  q: string;
  a: number;
  h: string;
}

export interface RutaTopicProgress {
  steps: Partial<Record<StepKey, StepResult>>;
  errs: SavedError[];
  passedAt?: number;
  revIdx?: number;
  nextReview?: number;
  lastStars?: number;
  reps?: { guia: number; solo: number; mix: number };
}

export type RutaState = Partial<Record<TemaId, RutaTopicProgress>>;

export interface LogEntry {
  ts: number;
  tema: string;
  step: StepKey | 'repaso' | 'estudio' | 'practica' | 'juego1' | 'juego2';
  kind: 'teoria' | 'intento';
  secs: number;
  pass?: boolean;
  acc?: number;
  rpm?: number;
  stars?: number;
}

export interface PlanMonth {
  month: string;
  phase: string;
  hours: string;
  items: string[];
}

export interface TemarioTopic {
  step: number;
  title: string;
}

export interface TemarioSection {
  heading?: string;
  items: TemarioTopic[];
}

export interface TemarioCourse {
  id: string;
  stageLabel: string;
  name: string;
  range: string;
  emoji: string;
  sections: TemarioSection[];
}

export interface QuizQuestion {
  q: string;
  a: number;
  h: string;
}

export interface WeeklyQuestion {
  cat: string;
  q: string;
  opts: (string | number)[];
  ans: string | number;
}

export interface RutaStepDef {
  key: StepKey;
  label: string;
  emoji: string;
}

export interface RutaStepConfig {
  label: string;
  n: number;
  mode: 'type' | 'choice';
  limit?: number;
  max?: number;
  min: {
    acc: number;
    rpm: number;
    obj: number;
  };
}

export interface SchedulePin {
  step: number;
}

export type SchedulePinMap = Record<string, SchedulePin>;

export interface TemarioFlatStep {
  step: number;
  title: string;
  stageId: string;
  stageLabel: string;
  stageName: string;
  emoji: string;
  sectionHeading?: string;
}

export type LinkedInteractive =
  | { kind: 'ruta'; temaId: TemaId; label: string }
  | { kind: 'course'; courseType: CourseType; label: string }
  | { kind: 'lesson'; lessonKey: string; label: string };

export interface ResolvedScheduleSlot { timeLabel?: string; isPinned?: boolean;
  slotKey: string;
  pinKey: string;
  colIdx: number;
  startMin: number;
  track: 'stem' | 'humanities' | 'practice';
  mode: 'auto' | 'manual' | 'practice' | 'completed';
  completedTrack?: 'stem' | 'humanities';
  primaryStep: TemarioFlatStep | null;
  practiceSteps: TemarioFlatStep[];
  isCompleted: boolean;
}

export interface WeekScheduleSummary {
  weekIdx: number;
  weekNumber: number;
  totalWeeks: number;
  startDate: Date;
  endDate: Date;
  dateRangeLabel: string;
  dayDates: { colIdx: number; shortDate: string; isoDate: string }[];
  stemSteps: TemarioFlatStep[];
  humanitiesSteps: TemarioFlatStep[];
  stemRangeLabel: string;
  humRangeLabel: string;
  coursesLabel: string;
}

export interface TopicQuestion {
  q: string;
  opts: string[];
  ans: string;
  hint: string;
  inputType: 'number' | 'choice';
}

export interface TopicLesson {
  step: number;
  summary: string;
  keyRule: string;
  examples: string[];
}

export interface TopicSavedError {
  q: string;
  opts: string[];
  ans: string;
  hint: string;
  inputType: 'number' | 'choice';
}

export interface TopicStepProgress {
  studied?: boolean;
  practiced?: boolean;
  g1?: boolean;
  g2?: boolean;
  passedAt?: number;
  revIdx?: number;
  nextReview?: number;
  lastStars?: number;
  reps?: { guia: number; solo: number; mix: number };
  errs: TopicSavedError[];
}

export type TopicStudyState = Record<string, TopicStepProgress>;







