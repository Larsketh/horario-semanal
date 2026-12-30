import { lsGet, lsSet } from './storage';

export interface DelayRecord {
  id: string;
  dateYmd: string;
  timeText: string;
  slotKey: string;
  topicTitle: string;
  lateMins: number;
  reason: string;
  ts: number;
}

const DELAY_KEY = 'delay_logs_v1';

export function getTodayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentColIdx(): number {
  const jsDay = new Date().getDay(); // 0=Dom, 1=Lun...6=Sab
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function getNowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function loadDelayLogs(): DelayRecord[] {
  const raw = lsGet<DelayRecord[]>(DELAY_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

export function getTodayDelayForSlot(slotKey: string): DelayRecord | undefined {
  const today = getTodayYmd();
  return loadDelayLogs().find((r) => r && r.dateYmd === today && r.slotKey === slotKey);
}

export function computeSlotDelayMinutes(colIdx: number, startMin: number, isCurrentWeek: boolean): number {
  if (!isCurrentWeek) return 0;
  if (colIdx !== getCurrentColIdx()) return 0;
  const diff = getNowMinutes() - startMin;
  return diff > 5 ? diff : 0;
}

export function saveDelayRecord(entry: Omit<DelayRecord, 'id' | 'dateYmd' | 'timeText' | 'ts'>): DelayRecord {
  const d = new Date();
  const hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;

  const rec: DelayRecord = {
    ...entry,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    dateYmd: getTodayYmd(),
    timeText: `${h12}:${mm} ${ampm}`,
    ts: Date.now(),
  };

  const list = loadDelayLogs().filter((r) => !(r.dateYmd === rec.dateYmd && r.slotKey === rec.slotKey));
  list.unshift(rec);
  lsSet(DELAY_KEY, list.slice(0, 120));
  return rec;
}

