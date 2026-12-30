import { lsGet, lsSet } from './storage';
import type { TopicQuestion } from './types';

export interface WeakSpotEntry {
  step: number;
  q: string;
  opts: string[];
  ans: string;
  hint: string;
  inputType: 'number' | 'choice';
  weight: number;
  lastSecs: number;
}

const KEY = 'weak_spots_v1';

export function loadWeakSpots(): WeakSpotEntry[] {
  const data = lsGet<WeakSpotEntry[]>(KEY, []);
  return Array.isArray(data) ? data : [];
}

function saveWeakSpots(list: WeakSpotEntry[]): void {
  lsSet(KEY, list.slice(0, 80));
}

export function getWeakSpotsForStep(step: number): WeakSpotEntry[] {
  return loadWeakSpots()
    .filter((w) => w && w.step === step && w.weight > 0)
    .sort((a, b) => b.weight - a.weight);
}

export function injectWeakSpots(step: number, baseQuestions: TopicQuestion[]): TopicQuestion[] {
  const weak = getWeakSpotsForStep(step).slice(0, 2);
  if (weak.length === 0) return baseQuestions;

  const injected: TopicQuestion[] = weak.map((w) => ({
    q: w.q,
    opts: w.opts,
    ans: w.ans,
    hint: w.hint,
    inputType: w.inputType,
  }));

  const targetLen = baseQuestions.length || 6;
  const filteredBase = baseQuestions.filter((bq) => !injected.some((iq) => iq.q === bq.q));
  const merged = [...injected, ...filteredBase].slice(0, targetLen);

  for (let i = merged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [merged[i], merged[j]] = [merged[j], merged[i]];
  }
  return merged;
}

export function recordPracticeAttempt(
  step: number,
  qObj: TopicQuestion | undefined,
  isRight: boolean,
  elapsedMs: number,
): 'fast' | 'slow' | 'wrong' {
  if (!qObj) return isRight ? 'fast' : 'wrong';
  const secs = Math.round(elapsedMs / 100) / 10;
  const isSlow = isRight && elapsedMs > 3200;
  const list = loadWeakSpots();
  const idx = list.findIndex((x) => x.step === step && x.q === qObj.q);

  if (!isRight || isSlow) {
    const addW = !isRight ? 4 : 2;
    if (idx >= 0) {
      list[idx] = { ...list[idx], weight: Math.min(8, list[idx].weight + addW), lastSecs: secs };
    } else {
      list.unshift({
        step,
        q: qObj.q,
        opts: qObj.opts,
        ans: qObj.ans,
        hint: qObj.hint,
        inputType: qObj.inputType,
        weight: addW,
        lastSecs: secs,
      });
    }
    saveWeakSpots(list);
    return !isRight ? 'wrong' : 'slow';
  }

  if (idx >= 0) {
    list[idx].weight -= 1;
    list[idx].lastSecs = secs;
    saveWeakSpots(list.filter((x) => x.weight > 0));
  }
  return 'fast';
}
