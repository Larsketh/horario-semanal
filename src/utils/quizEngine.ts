import { HINT_T1, REVD, TEMAS_META } from './scheduleData';
import type {
  CourseType,
  LogEntry,
  QuizQuestion,
  RutaState,
  RutaTopicProgress,
  SavedError,
  SatScoreRecord,
  TemaId,
  TopicStudyState,
  WeeklyQuestion,
} from './types';

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatDateKey(ts: number | Date): string {
  const d = ts instanceof Date ? ts : new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function genMentalProblem(): { q: string; ans: number } {
  const r = (n: number) => Math.floor(Math.random() * n);
  const lvl = r(4);
  if (lvl === 0) {
    const a = 10 + r(90);
    const b = 10 + r(90);
    return { q: `${a} + ${b} = ?`, ans: a + b };
  }
  if (lvl === 1) {
    const a = 100 + r(800);
    const b = 100 + r(500);
    return { q: `${a} + ${b} = ?`, ans: a + b };
  }
  if (lvl === 2) {
    const a = (100 + r(500)) * 10;
    const b = (100 + r(400)) * 10;
    return { q: `${a} + ${b} = ?`, ans: a + b };
  }
  const nums = Array.from({ length: 4 + r(2) }, () => 3 + r(23));
  return {
    q: `${nums.join(' + ')} = ?`,
    ans: nums.reduce((s, v) => s + v, 0),
  };
}

export function genCourseProblem(type: CourseType): { q: string; ans: number } {
  if (type === 'mental') return genMentalProblem();
  if (type === 'sum') {
    const a = Math.floor(Math.random() * 18) + 4;
    const b = Math.floor(Math.random() * 15) + 3;
    return { q: `${a} + ${b} = ?`, ans: a + b };
  }
  if (type === 'neg') {
    const a = Math.floor(Math.random() * 10) + 2;
    const b = Math.floor(Math.random() * 10) + 2;
    const mode = Math.floor(Math.random() * 3);
    if (mode === 0) return { q: `-${a} - ${b} = ?`, ans: -a - b };
    if (mode === 1) return { q: `-${a} + ${b} = ?`, ans: -a + b };
    return { q: `+${a} - ${b} = ?`, ans: a - b };
  }
  const n = Math.floor(Math.random() * 10) + 1;
  return { q: `2 × ${n} = ?`, ans: 2 * n };
}

export function buildCourseOptions(type: CourseType, ans: number): number[] {
  const opts = new Set<number>([ans]);
  let guard = 0;
  while (opts.size < 4 && guard < 100) {
    guard++;
    const delta =
      type === 'mental'
        ? [-10, -2, -1, 1, 2, 10][Math.floor(Math.random() * 6)]
        : Math.floor(Math.random() * 7) - 3;
    const fake = ans + delta;
    if ((type === 'neg' || fake > 0) && fake !== ans) {
      opts.add(fake);
    }
  }
  let fallback = 1;
  while (opts.size < 4) {
    if (ans + fallback !== ans) opts.add(ans + fallback);
    fallback++;
  }
  return shuffleArray([...opts]);
}

export function buildRutaQuestion(tema: TemaId, max = 10): QuizQuestion {
  if (tema === 't1') {
    const tables = [2, 5, 10] as const;
    const t = tables[randomInt(0, 2)];
    const n = randomInt(1, max);
    const swap = Math.random() < 0.5;
    return {
      q: swap ? `${n} × ${t} = ?` : `${t} × ${n} = ?`,
      a: t * n,
      h: HINT_T1[t],
    };
  }
  return { q: '2 × 1 = ?', a: 2, h: HINT_T1[2] };
}

export function buildRutaChoiceOptions(answer: number): number[] {
  const set = new Set<number>([answer]);
  const offsets = [-10, -5, -2, -1, 1, 2, 5, 10];
  let guard = 0;
  while (set.size < 4 && guard < 100) {
    guard++;
    const fake = answer + offsets[randomInt(0, offsets.length - 1)];
    if (fake > 0) set.add(fake);
  }
  let fallback = 1;
  while (set.size < 4) {
    set.add(answer + fallback);
    fallback++;
  }
  return shuffleArray([...set]);
}

export function buildWeeklyQuestions(): WeeklyQuestion[] {
  const qs: WeeklyQuestion[] = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.floor(Math.random() * 16) + 5;
    const b = Math.floor(Math.random() * 14) + 4;
    const ans = a + b;
    qs.push({
      cat: 'Sumas',
      q: `${a} + ${b} = ?`,
      opts: shuffleArray([ans, ans + 2, ans - 1, ans + 10]),
      ans,
    });
  }
  for (let i = 0; i < 4; i++) {
    const n = Math.floor(Math.random() * 9) + 2;
    const ans = 2 * n;
    qs.push({
      cat: 'Tabla 2',
      q: `2 × ${n} = ?`,
      opts: shuffleArray([ans, ans + 2, ans - 2, ans + 4]),
      ans,
    });
  }
  qs.push(
    { cat: 'Signos', q: '-8 + 5 = ?', opts: shuffleArray(['-3', '3', '-13', '13']), ans: '-3' },
    { cat: 'Signos', q: '-6 - 4 = ?', opts: shuffleArray(['-10', '10', '-2', '2']), ans: '-10' },
    { cat: 'Fracciones', q: '2/5 + 1/5 = ?', opts: shuffleArray(['3/5', '3/10', '2/5', '1/5']), ans: '3/5' },
    { cat: 'Fracciones', q: '5/8 - 2/8 = ?', opts: shuffleArray(['3/8', '7/8', '3/0', '2/8']), ans: '3/8' },
    { cat: 'Ecuaciones', q: 'Si x + 6 = 14, ¿cuánto vale x?', opts: shuffleArray(['8', '20', '7', '9']), ans: '8' },
    { cat: 'Ecuaciones', q: 'Si 3x = 18, ¿cuánto vale x?', opts: shuffleArray(['6', '15', '21', '5']), ans: '6' },
    {
      cat: 'Comunicación',
      q: '¿Cuál es el VERBO en: "Carlos programa rápido"?',
      opts: shuffleArray(['programa', 'Carlos', 'rápido', 'ninguno']),
      ans: 'programa',
    },
    {
      cat: 'Comunicación',
      q: '¿Cuál es el SUSTANTIVO en: "El sol calienta Pisco"?',
      opts: shuffleArray(['sol', 'calienta', 'el', 'muy']),
      ans: 'sol',
    },
    {
      cat: 'Comunicación',
      q: '¿Cuál es el ADJETIVO en: "Laptop rápida"?',
      opts: shuffleArray(['rápida', 'laptop', 'es', 'hoy']),
      ans: 'rápida',
    },
    {
      cat: 'Comunicación',
      q: '¿Quién es el SUJETO en: "Los alumnos estudian"?',
      opts: shuffleArray(['Los alumnos', 'estudian', 'alumnos', 'los']),
      ans: 'Los alumnos',
    },
    {
      cat: 'Lógica/Inglés',
      q: 'En inglés tech, ¿qué significa "Loop"?',
      opts: shuffleArray(['Bucle', 'Salida', 'Error', 'Pantalla']),
      ans: 'Bucle',
    },
    {
      cat: 'Lógica/Inglés',
      q: 'Serie lógica: 2, 4, 8, 16, ...',
      opts: shuffleArray(['32', '20', '24', '18']),
      ans: '32',
    },
  );
  return qs;
}

export function calcStars(
  acc: number,
  rpm: number,
  min: { acc: number; rpm: number; obj: number },
): number {
  if (acc < min.acc || rpm < min.rpm) {
    return acc >= min.acc * 0.85 || rpm >= min.rpm * 0.85 ? 2 : 1;
  }
  let stars = 3;
  if (acc >= 95 && rpm >= (min.rpm + min.obj) / 2) stars = 4;
  if (acc >= 98 && rpm >= min.obj) stars = 5;
  return stars;
}

export function computeQuizScore(acc: number, rpm: number): number {
  return Math.round(acc * 10 + rpm * 40);
}

export function getMasteryStatus(
  progress?: RutaTopicProgress,
  nowMs: number = Date.now(),
): { label: string; color: string } {
  if (!progress || !progress.passedAt || !progress.nextReview) {
    return { label: 'Sin aprender', color: '#a19bb5' };
  }
  const overdueDays = (nowMs - progress.nextReview) / 864e5;
  if (overdueDays > 3) return { label: 'Por repasar', color: '#fda4af' };
  if (overdueDays > 0 || (progress.lastStars ?? 0) < 4) {
    return { label: 'Medio', color: '#fcd34d' };
  }
  return { label: 'Fuerte', color: '#86efac' };
}

export function getDueTemas(ruta: RutaState, nowMs: number = Date.now()): TemaId[] {
  return (Object.keys(TEMAS_META) as TemaId[]).filter((id) => {
    const p = ruta[id];
    return Boolean(p && p.passedAt && p.nextReview !== undefined && p.nextReview <= nowMs);
  });
}

export function mergeSavedErrors(existing: SavedError[], incoming: SavedError[]): SavedError[] {
  const next = existing.slice();
  for (const err of incoming) {
    if (!next.some((x) => x.q === err.q)) {
      next.push({ q: err.q, a: err.a, h: err.h });
    }
  }
  return next.slice(-15);
}

export function computeNextReviewState(
  prevRevIdx: number | undefined,
  passed: boolean,
  nowMs: number = Date.now(),
): { revIdx: number; nextReview: number } {
  const revIdx = passed ? Math.min((prevRevIdx ?? 0) + 1, REVD.length - 1) : 0;
  return {
    revIdx,
    nextReview: nowMs + REVD[revIdx] * 864e5,
  };
}

export function formatDuration(totalSecs: number): string {
  const s = Math.max(0, Math.round(totalSecs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h
    ? `${h}h ${String(m).padStart(2, '0')}m`
    : `${m}m ${String(s % 60).padStart(2, '0')}s`;
}

export function computeStatsSummary(
  log: LogEntry[],
  ruta: RutaState,
  satScores: SatScoreRecord[],
  nowMs: number = Date.now(),
  topicStudy: TopicStudyState = {},
) {
  const sumSecs = (pred: (e: LogEntry) => boolean) =>
    log.filter(pred).reduce((acc, item) => acc + (item.secs || 0), 0);

  const okSecs = sumSecs((e) => e.kind === 'intento' && Boolean(e.pass));
  const failSecs = sumSecs((e) => e.kind === 'intento' && !e.pass);
  const learnSecs = sumSecs((e) => e.kind === 'teoria');
  const totalSecs = okSecs + failSecs + learnSecs;

  const todayKey = formatDateKey(nowMs);
  const todaySecs = sumSecs((e) => formatDateKey(e.ts) === todayKey);

  const loggedDays = new Set(log.map((e) => formatDateKey(e.ts)));
  let streak = 0;
  let offsetDays = loggedDays.has(todayKey) ? 0 : 1;
  while (loggedDays.has(formatDateKey(nowMs - offsetDays * 864e5))) {
    streak++;
    offsetDays++;
  }

  const temaIds = Object.keys(TEMAS_META) as TemaId[];
  const approvedTemas = temaIds.filter((id) => Boolean(ruta[id]?.passedAt));
  const topicApprovedEntries = Object.values(topicStudy).filter((p) => Boolean(p?.passedAt));
  const approvedToday =
    approvedTemas.filter(
      (id) => ruta[id]?.passedAt && formatDateKey(ruta[id]!.passedAt!) === todayKey,
    ).length +
    topicApprovedEntries.filter(
      (p) => p?.passedAt && formatDateKey(p.passedAt) === todayKey,
    ).length;

  const N = 14;
  const series = {
    tiempo: [] as number[],
    vel: [] as number[],
    prec: [] as number[],
    cob: [] as number[],
  };
  const labels: number[] = [];

  for (let j = 0; j < N; j++) {
    const dayMs = nowMs - (N - 1 - j) * 864e5;
    const key = formatDateKey(dayMs);
    const entries = log.filter((e) => formatDateKey(e.ts) === key);
    const graded = entries.filter((e) => e.rpm != null);
    const endOfDay = new Date(dayMs);
    endOfDay.setHours(23, 59, 59, 999);
    const endMs = endOfDay.getTime();

    labels.push(new Date(dayMs).getDate());
    series.tiempo.push(entries.reduce((s, e) => s + (e.secs || 0), 0) / 60);
    series.vel.push(
      graded.length ? graded.reduce((s, e) => s + (e.rpm || 0), 0) / graded.length : 0,
    );
    series.prec.push(
      graded.length ? graded.reduce((s, e) => s + (e.acc || 0), 0) / graded.length : 0,
    );
    const cobRuta = approvedTemas.filter((id) => (ruta[id]?.passedAt ?? Infinity) <= endMs).length;
    const cobTopics = topicApprovedEntries.filter((p) => (p.passedAt ?? Infinity) <= endMs).length;
    const cobTotal = cobTopics > 0 ? 350 : Math.max(1, temaIds.length);
    series.cob.push(((cobTopics > 0 ? cobTopics : cobRuta) / cobTotal) * 100);
  }

  return {
    okSecs,
    failSecs,
    learnSecs,
    totalSecs,
    todaySecs,
    goalSecs: 7 * 3600,
    streak,
    approvedCount: approvedTemas.length,
    topicApprovedCount: topicApprovedEntries.length,
    totalTemasCount: temaIds.length,
    approvedToday,
    labels,
    series,
    recentSat: satScores.slice(-5).reverse(),
  };
}
