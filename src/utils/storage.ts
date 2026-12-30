import { syncSingleKeyToCloud } from './firebaseCloud';
import type {
  LogEntry,
  RutaState,
  SatScoreRecord,
  SchedulePinMap,
  StudyProgressState,
  TopicStudyState,
} from './types';

export const STORAGE_KEYS = [
  'ruta_v1',
  'log_v1',
  'study_prog_v2',
  'sat_scores_v1',
  'temario_v1',
  'plan_v1',
  'schedule_temario_v1',
  'topic_study_v1',
] as const;

export type StorageKey = (typeof STORAGE_KEYS)[number];

export function lsGet<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw || raw === 'null' || raw === 'undefined') return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null && fallback !== null) return fallback;
    if (typeof fallback === 'object' && fallback !== null && !Array.isArray(fallback)) {
      if (typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
      return { ...fallback, ...parsed };
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function lsSet<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
    void syncSingleKeyToCloud(key, value);
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function defaultStudyProgress(): StudyProgressState {
  return {
    t2: { g1: false, g2: false, ex: false },
    sum: { g1: false, g2: false, ex: false },
    neg: { g1: false, g2: false, ex: false },
    mental: { g1: false, g2: false, ex: false },
  };
}

export function loadStudyProgress(): StudyProgressState {
  const saved = lsGet<Partial<StudyProgressState> | null>('study_prog_v2', null);
  const base = defaultStudyProgress();
  if (!saved) return base;
  return {
    t2: { ...base.t2, ...saved.t2 },
    sum: { ...base.sum, ...saved.sum },
    neg: { ...base.neg, ...saved.neg },
    mental: { ...base.mental, ...saved.mental },
  };
}

export function loadSatScores(): SatScoreRecord[] {
  const data = lsGet<SatScoreRecord[]>('sat_scores_v1', []);
  return Array.isArray(data) ? data : [];
}

export function loadRutaState(): RutaState {
  const data = lsGet<RutaState>('ruta_v1', {});
  return data && typeof data === 'object' ? data : {};
}

export function loadLogEntries(): LogEntry[] {
  const data = lsGet<LogEntry[]>('log_v1', []);
  return Array.isArray(data) ? data : [];
}

export function loadCheckboxMap(key: 'temario_v1' | 'plan_v1'): Record<string, number> {
  const data = lsGet<Record<string, number>>(key, {});
  return data && typeof data === 'object' ? data : {};
}

export function sanitizeSchedulePins(
  raw: SchedulePinMap,
  clearAccidentalMondayHistoria = false,
): SchedulePinMap {
  const cleaned: SchedulePinMap = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!/^w\d+-\d+-\d+$/.test(key)) continue;
    if (!val || typeof val.step !== 'number') continue;
    const parts = key.split('-');
    const colIdx = Number(parts[1]);
    if (clearAccidentalMondayHistoria && colIdx === 0 && val.step >= 333 && val.step <= 350) {
      continue;
    }
    cleaned[key] = { step: val.step };
  }
  return cleaned;
}

export function loadSchedulePins(): SchedulePinMap {
  const data = lsGet<SchedulePinMap>('schedule_temario_v1', {});
  const raw = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  const migrated = lsGet<number>('schedule_pin_fix_v2', 0) === 1;
  const cleaned = sanitizeSchedulePins(raw, !migrated);
  if (!migrated || Object.keys(cleaned).length !== Object.keys(raw).length) {
    lsSet('schedule_temario_v1', cleaned);
    if (!migrated) lsSet('schedule_pin_fix_v2', 1);
  }
  return cleaned;
}

export function loadTopicStudyState(): TopicStudyState {
  const data = lsGet<TopicStudyState>('topic_study_v1', {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

export function appendLogEntry(prev: LogEntry[], entry: Omit<LogEntry, 'ts'>): LogEntry[] {
  const next = [...prev, { ts: Date.now(), ...entry }];
  const trimmed = next.length > 2000 ? next.slice(-2000) : next;
  lsSet('log_v1', trimmed);
  return trimmed;
}

export function exportBackupJson(): string {
  const payload: Record<string, unknown> = {};
  for (const key of STORAGE_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) payload[key] = JSON.parse(raw);
    } catch {
      // Skip malformed entry
    }
  }
  return JSON.stringify(payload);
}

export function importBackupJson(rawText: string): { ok: boolean; message: string } {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, message: 'Ese texto no es una copia válida.' };
    }
    let applied = 0;
    for (const key of STORAGE_KEYS) {
      if (parsed[key] !== undefined) {
        lsSet(key, parsed[key]);
        applied++;
      }
    }
    if (applied === 0) {
      return { ok: false, message: 'No se encontraron datos válidos en la copia.' };
    }
    return { ok: true, message: 'Copia importada correctamente.' };
  } catch {
    return { ok: false, message: 'Ese texto no es una copia válida.' };
  }
}



export function resetAllProgress(): void {
  try { localStorage.clear(); } catch {}
  try {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem('study_streak_v1');
  } catch {}
}


