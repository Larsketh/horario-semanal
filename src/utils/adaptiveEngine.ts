import { loadWeakSpots, type WeakSpotEntry } from './weakSpots';
import { getTemarioStepByNumber } from './temarioSchedule';
import { getTodayAdaptation, resolveLiveAdaptation } from './dayAdapter';

export interface UnknownGapItem {
  id: string;
  step: number;
  topicTitle: string;
  source: 'fallo' | 'hoja_blanca';
  text: string;
  subtext?: string;
}

export interface AdaptiveReportState {
  phaseName: string;
  phaseBadge: string;
  autoBlockMinutes: number;
  nextMilestoneText: string;
  progressPctToNext: number;
  unknownGaps: UnknownGapItem[];
  weakEntries: WeakSpotEntry[];
}

export function getAllUnknownGaps(): UnknownGapItem[] {
  const items: UnknownGapItem[] = [];
  const weak = loadWeakSpots().filter((w) => w && w.weight > 0);
  weak.forEach((w, idx) => {
    const meta = getTemarioStepByNumber(w.step);
    items.push({
      id: `weak_${w.step}_${idx}_${w.q.slice(0, 12)}`,
      step: w.step,
      topicTitle: meta ? `Tema ${w.step}: ${meta.title}` : `Tema ${w.step}`,
      source: 'fallo',
      text: w.q,
      subtext: `Respuesta correcta: ${w.ans}`,
    });
  });

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('mastery_loop_v2_')) {
        const raw = JSON.parse(localStorage.getItem(k) || 'null');
        const gapText = (raw?.redGaps || '').trim();
        if (gapText) {
          const stepNum = Number(k.replace(/\D+/g, '')) || 1;
          const meta = getTemarioStepByNumber(stepNum);
          items.push({
            id: k,
            step: stepNum,
            topicTitle: meta ? `Tema ${stepNum}: ${meta.title}` : `Tema ${stepNum}`,
            source: 'hoja_blanca',
            text: gapText,
            subtext: 'Anotado en tu hoja en blanco (Feynman)',
          });
        }
      }
    }
  } catch {}
  return items;
}

export function dismissUnknownGap(item: UnknownGapItem): void {
  try {
    if (item.source === 'hoja_blanca') {
      const raw = JSON.parse(localStorage.getItem(item.id) || '{}');
      raw.redGaps = '';
      localStorage.setItem(item.id, JSON.stringify(raw));
    } else {
      const raw = JSON.parse(localStorage.getItem('weak_spots_v1') || '[]');
      if (Array.isArray(raw)) {
        const filtered = raw.filter((w: any) => !(w.step === item.step && w.q === item.text));
        localStorage.setItem('weak_spots_v1', JSON.stringify(filtered));
      }
    }
  } catch {}
}

export function getAdaptiveReportState(temarioDone: number): AdaptiveReportState {
  const unknownGaps = getAllUnknownGaps();
  const weakEntries = loadWeakSpots().filter((w) => w && w.weight > 0);

  let phaseName = 'Fase 1 · Arranque sin fricción';
  let phaseBadge = '🌱 Arranque · 25 min';
  let autoBlockMinutes = 25;
  let nextMilestoneText = `Completa ${Math.max(0, 7 - temarioDone)} temas más para subir automático a 35 min`;
  let progressPctToNext = Math.min(100, Math.round((temarioDone / 7) * 100));

  if (temarioDone >= 20) {
    phaseName = 'Fase 3 · Ritmo Admisión UNI';
    phaseBadge = '🔥 Modo UNI · 45 min';
    autoBlockMinutes = 45;
    nextMilestoneText = 'Ritmo máximo de 45 min desbloqueado y activo';
    progressPctToNext = 100;
  } else if (temarioDone >= 7) {
    phaseName = 'Fase 2 · Construcción de Velocidad';
    phaseBadge = '⚡ Ritmo · 35 min';
    autoBlockMinutes = 35;
    nextMilestoneText = `Completa ${Math.max(0, 20 - temarioDone)} temas más para subir automático a 45 min UNI`;
    progressPctToNext = Math.min(100, Math.round(((temarioDone - 7) / 13) * 100));
  }

  const liveAdapt = resolveLiveAdaptation(getTodayAdaptation());
  if (liveAdapt) {
    autoBlockMinutes = liveAdapt.scenario === 'unwell' ? 15 : (liveAdapt.scenario === 'all_nighter' || liveAdapt.scenario === 'noise_visitors') ? 25 : (liveAdapt.scenario === 'woke_late' || liveAdapt.scenario === 'outing') ? 30 : 35;
  }

  return {
    phaseName,
    phaseBadge,
    autoBlockMinutes,
    nextMilestoneText,
    progressPctToNext,
    unknownGaps,
    weakEntries,
  };
}

