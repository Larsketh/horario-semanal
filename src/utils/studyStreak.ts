import { lsGet, lsSet } from './storage';

export interface StudyStreakState {
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD local
  todayDate: string;      // YYYY-MM-DD local
  todaySeconds: number;
  totalSeconds: number;
}

export const STREAK_KEY = 'study_streak_v1';

function getLocalYMD(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayYMD(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalYMD(d);
}

export function loadStudyStreak(): StudyStreakState {
  const today = getLocalYMD();
  const yesterday = getYesterdayYMD();
  const raw = lsGet<StudyStreakState>(STREAK_KEY, {
    streakDays: 0,
    lastActiveDate: '',
    todayDate: today,
    todaySeconds: 0,
    totalSeconds: 0,
  });

  const todaySeconds = raw.todayDate === today ? raw.todaySeconds : 0;
  let streakDays = raw.streakDays;
  if (raw.lastActiveDate && raw.lastActiveDate !== today && raw.lastActiveDate !== yesterday) {
    streakDays = 0;
  }

  return {
    streakDays,
    lastActiveDate: raw.lastActiveDate,
    todayDate: today,
    todaySeconds,
    totalSeconds: raw.totalSeconds || 0,
  };
}

export function addActiveStudySeconds(deltaSec: number): StudyStreakState {
  const today = getLocalYMD();
  const yesterday = getYesterdayYMD();
  const cur = loadStudyStreak();

  let nextStreak = cur.streakDays;
  if (cur.lastActiveDate !== today) {
    nextStreak = cur.lastActiveDate === yesterday ? cur.streakDays + 1 : 1;
  }

  const next: StudyStreakState = {
    streakDays: nextStreak,
    lastActiveDate: today,
    todayDate: today,
    todaySeconds: cur.todaySeconds + deltaSec,
    totalSeconds: cur.totalSeconds + deltaSec,
  };

  lsSet(STREAK_KEY, next);
  window.dispatchEvent(new Event('study-streak-updated'));
  return next;
}

export function formatStudyDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}
