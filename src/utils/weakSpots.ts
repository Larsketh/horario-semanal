import type { TopicQuestion } from './types';

export interface WeakSpotEntry {
  key: string;
  step: number;
  question: TopicQuestion;
  weight: number;
  lastMs: number;
  updatedAt: number;
}

const STORAGE_KEY = 'horario_weak_spots_v1';
export const AUTO_SPEED_MS = 3200; // 3.2s umbral de automaticidad

function loadMap(): Record<string, WeakSpotEntry> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, WeakSpotEntry>) : {};
  } catch {
    return {};
  }
}

function saveMap(map: Record<string, WeakSpotEntry>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {}
}

export function recordPracticeAttempt(
  step: number,
  q: TopicQuestion,
  isCorrect: boolean,
  elapsedMs: number,
): 'fast' | 'slow' | 'wrong' {
  const map = loadMap();
  const key = `${step}::${q.q}`;
  const prev = map[key];

  if (!isCorrect) {
    map[key] = {
      key,
      step,
      question: q,
      weight: Math.min(8, (prev?.weight ?? 1) + 3),
      lastMs: elapsedMs,
      updatedAt: Date.now(),
    };
    saveMap(map);
    return 'wrong';
  }

  if (elapsedMs > AUTO_SPEED_MS) {
    map[key] = {
      key,
      step,
      question: q,
      weight: Math.min(6, (prev?.weight ?? 0) + 2),
      lastMs: elapsedMs,
      updatedAt: Date.now(),
    };
    saveMap(map);
    return 'slow';
  }

  if (prev) {
    const nextW = prev.weight - 1;
    if (nextW <= 0) delete map[key];
    else map[key] = { ...prev, weight: nextW, lastMs: elapsedMs, updatedAt: Date.now() };
    saveMap(map);
  }
  return 'fast';
}

export function getWeakSpotsForStep(step: number): WeakSpotEntry[] {
  const map = loadMap();
  return Object.values(map)
    .filter((e) => e.step === step && e.weight > 0)
    .sort((a, b) => b.weight - a.weight || b.updatedAt - a.updatedAt);
}

export function injectWeakSpots(step: number, baseQuestions: TopicQuestion[]): TopicQuestion[] {
  const weak = getWeakSpotsForStep(step);
  if (weak.length === 0 || baseQuestions.length < 3) return baseQuestions;
  const out = [...baseQuestions];
  const top = weak.slice(0, 2);
  top.forEach((w, idx) => {
    const targetPos = Math.min(out.length - 1, idx === 0 ? 1 : 4);
    out[targetPos] = { ...w.question };
  });
  return out;
}
