import { SCHEDULE_ROWS, DAY_COLUMNS } from './scheduleData';
import { getTemarioStepByNumber } from './temarioSchedule';
import { getTodayAdaptation, resolveLiveAdaptation, getWeeklySleepSummary, fmtMin } from './dayAdapter';
import { getAdaptiveReportState } from './adaptiveEngine';

export interface LiveCoachAdvice {
  badge: string;
  headline: string;
  actionLabel?: string;
  actionStep?: number;
}

export function getLiveCoachAdvice(now: Date, nextPendingStep: number, weekDoneCount: number, weekTotalCount: number): LiveCoachAdvice {
  const jsDay = now.getDay();
  const colIdx = jsDay === 0 ? 6 : jsDay - 1;
  const dayName = DAY_COLUMNS[colIdx]?.name ?? 'Hoy';
  const hour = now.getHours();
  const nowMins = hour * 60 + now.getMinutes();
  const stepMeta = getTemarioStepByNumber(nextPendingStep);
  const topicShort = stepMeta ? `Tema ${nextPendingStep}: ${stepMeta.title}` : `Tema ${nextPendingStep}`;

  const adaptation = resolveLiveAdaptation(getTodayAdaptation());
  const urgentRow = SCHEDULE_ROWS.find((r) => {
    const c = r.cells[colIdx];
    return c && !c.isContinuation && r.startMin > nowMins && r.startMin - nowMins <= 5;
  });
  if (urgentRow && !adaptation?.waitingReturn) {
    const nextCell = urgentRow.cells[colIdx];
    const minsLeft = urgentRow.startMin - nowMins;
    const tLow = nextCell.title.toLowerCase();
    let prepTip = `Quedan ${minsLeft} min para ${nextCell.title}: cierra distracciones ahora y cambia de actividad al instante.`;
    if (tLow.includes('almuerzo') || tLow.includes('cena')) {
      prepTip = `Quedan ${minsLeft} min: pausa el video ahora, cierra pestañas, lávate las manos y ve directo a comer sin atrasarte.`;
    } else if (nextCell.tag === 'study') {
      prepTip = `Quedan ${minsLeft} min: corta videos y aleja el celular ya. Abre ${topicShort}, toma lápiz y hoja y arranca en 5 segundos sin pensarlo.`;
    } else if (nextCell.tag === 'clean') {
      prepTip = `Quedan ${minsLeft} min: suelta la pantalla ahora y arranca directo por el Paso 1 (remojo / arriba) antes de que aparezca la flojera.`;
    } else if (nextCell.tag === 'exercise') {
      prepTip = `Quedan ${minsLeft} min: deja el video ya, toma agua y ponte en posición para la primera serie sin negociar contigo.`;
    } else if (tLow.includes('basura') || tLow.includes('ducha')) {
      prepTip = `Quedan ${minsLeft} min: corta lo que estés viendo y hazlo en un solo movimiento ya; en 10 min quedas libre.`;
    } else if (nextCell.tag === 'sleep') {
      prepTip = `Quedan ${minsLeft} min: apaga pantallas y celular ya, acuéstate en cuarto ventilado para despertar fuerte mañana.`;
    }
    return {
      badge: `⏳ En ${minsLeft} min · ${nextCell.title}`,
      headline: prepTip,
    };
  }

  if (adaptation) {
    if (adaptation.scenario === 'all_nighter') {
      const alarm1 = fmtMin(adaptation.resumeAtMin);
      const alarmMax = fmtMin(adaptation.resumeAtMin + 90);
      if (adaptation.waitingReturn && nowMins < adaptation.resumeAtMin + 90) {
        return {
          badge: `😴 Recuperación · Alarma ${alarm1}`,
          headline: `Duerme ahora. Pon alarma a las ${alarm1} (límite ${alarmMax}). No duermas hasta la tarde para no arruinar tu sueño de esta noche.`,
        };
      }
      return {
        badge: `⚡ Modo Express`,
        headline: `Toma agua, recibe luz natural y haz 2 bloques de 25 min en ${topicShort}. Hoy acuéstate a las 10:30 PM.`,
        actionLabel: `🚀 Entrar: Tema ${nextPendingStep}`,
        actionStep: nextPendingStep,
      };
    }

    if (adaptation.scenario === 'woke_late') {
      return {
        badge: `⏰ Reajuste Activo`,
        headline: `Hoy se fue la mañana, pero no perdiste el día. Hidrátate, come y haz 2 bloques de 30 min para completar ${topicShort}.`,
        actionLabel: `🚀 Empezar: Tema ${nextPendingStep}`,
        actionStep: nextPendingStep,
      };
    }

    if (adaptation.scenario === 'outing') {
      return {
        badge: `🚶 Salida en curso`,
        headline: `Horario en pausa sin penalización. Al volver a casa retomamos desde esa hora.`,
      };
    }

    if (adaptation.scenario === 'power_outage') {
      return {
        badge: `⚡ Sin luz · Modo Papel`,
        headline: `Sin electricidad: practica ${topicShort} en cuaderno con lápiz y papel. Cuando vuelva la luz, rinde el test.`,
      };
    }

    if (adaptation.scenario === 'unwell') {
      return {
        badge: `🤒 Salud Primero`,
        headline: `Descansa e hidrátate primero. Más tarde haz solo 15 min suaves en ${topicShort} sin cronómetro para mantener la racha.`,
        actionLabel: `🛡️ Suave: Tema ${nextPendingStep}`,
        actionStep: nextPendingStep,
      };
    }

    if (adaptation.scenario === 'noise_visitors') {
      return {
        badge: `🎧 Modo Audífonos`,
        headline: `Con ruido ambiental: usa audífonos y juega los Niveles 1 al 4. Deja la lectura para la noche en silencio.`,
        actionLabel: `🎮 Jugar Niveles`,
        actionStep: nextPendingStep,
      };
    }
  }

  const nextRow = SCHEDULE_ROWS.find((r) => {
    const c = r.cells[colIdx];
    return c && !c.isContinuation && r.startMin > nowMins && r.startMin - nowMins <= 15;
  });
  if (nextRow) {
    const nextCell = nextRow.cells[colIdx];
    const minsLeft = nextRow.startMin - nowMins;
    const tLow = nextCell.title.toLowerCase();
    let prepTip = `En ${minsLeft} min empieza: ${nextCell.title}.`;
    if (minsLeft <= 5) {
      if (tLow.includes('almuerzo') || tLow.includes('cena')) {
        prepTip = `Quedan ${minsLeft} min: pausa el video ahora, cierra pestañas, lávate las manos y ve directo a comer sin atrasarte.`;
      } else if (nextCell.tag === 'study') {
        prepTip = `Quedan ${minsLeft} min: corta videos y aleja el celular ya. Abre ${topicShort}, toma lápiz y hoja y arranca en 5 segundos sin pensarlo.`;
      } else if (nextCell.tag === 'clean') {
        prepTip = `Quedan ${minsLeft} min: suelta la pantalla ahora y arranca directo por el Paso 1 (remojo / arriba) antes de que aparezca la flojera.`;
      } else if (nextCell.tag === 'exercise') {
        prepTip = `Quedan ${minsLeft} min: deja el video ya, toma agua y ponte en posición para la primera serie sin negociar contigo.`;
      } else if (tLow.includes('basura') || tLow.includes('ducha')) {
        prepTip = `Quedan ${minsLeft} min: corta lo que estés viendo y hazlo en un solo movimiento ya; en 10 min quedas libre.`;
      } else if (nextCell.tag === 'sleep') {
        prepTip = `Quedan ${minsLeft} min: apaga pantallas y celular ya, acuéstate en cuarto ventilado para despertar fuerte mañana.`;
      } else {
        prepTip = `Quedan ${minsLeft} min para ${nextCell.title}: cierra distracciones ahora y cambia de actividad al instante.`;
      }
    } else if (nextCell.tag === 'study') {
      prepTip = `En ${minsLeft} min toca estudiar ${topicShort}. Ten lista tu hoja en blanco y lápiz.`;
    } else if (nextCell.tag === 'exercise') {
      prepTip = `En ${minsLeft} min toca ${nextCell.title}. Toma agua antes de empezar.`;
    } else if (nextCell.tag === 'sleep') {
      prepTip = `En ${minsLeft} min toca dormir. Apaga pantallas para descansar bien.`;
    }
    return {
      badge: `⏳ En ${minsLeft} min · ${nextCell.emoji} ${nextCell.title}`,
      headline: prepTip,
      actionLabel: nextCell.tag === 'study' ? `🎯 Entrar: Tema ${nextPendingStep}` : undefined,
      actionStep: nextCell.tag === 'study' ? nextPendingStep : undefined,
    };
  }

  if (nowMins >= 22 * 60 + 30 || hour < 7) {
    const sleepMeta = getWeeklySleepSummary();
    return {
      badge: `🌙 Hora de dormir · Meta ${sleepMeta.recommendedWakeLabel}`,
      headline: `Duerme bien para consolidar lo aprendido (meta despertar: ${sleepMeta.recommendedWakeLabel}).`,
    };
  }

  const activeStudy = SCHEDULE_ROWS.find((r) => r.cells[colIdx]?.tag === 'study' && nowMins >= r.startMin + 5 && nowMins < r.endMin);
  if (activeStudy) {
    return {
      badge: `⏰ Bloque iniciado (+${nowMins - activeStudy.startMin}m)`,
      headline: `Cierra distracciones y entra directo a ${topicShort}.`,
      actionLabel: `🚀 Entrar: Tema ${nextPendingStep}`,
      actionStep: nextPendingStep,
    };
  }

  const currentRow = SCHEDULE_ROWS.find((r) => nowMins >= r.startMin && nowMins < r.endMin);
  const currentCell = currentRow?.cells[colIdx];
  if (currentRow && currentCell && !currentCell.isContinuation) {
    return {
      badge: `🕒 Ahora · ${currentCell.emoji} ${currentCell.title} (-${currentRow.endMin - nowMins}m)`,
      headline: currentCell.subtitle || `Actividad actual en curso.`,
      actionLabel: currentCell.tag === 'study' ? `🚀 Abrir: Tema ${nextPendingStep}` : undefined,
      actionStep: currentCell.tag === 'study' ? nextPendingStep : undefined,
    };
  }

  if (colIdx === 6) {
    return {
      badge: `☀️ Domingo (${weekDoneCount}/${weekTotalCount})`,
      headline: `Hoy toca repasar en voz alta lo aprendido esta semana.`,
      actionLabel: `🚀 Repasar: Tema ${nextPendingStep}`,
      actionStep: nextPendingStep,
    };
  }

  const report = getAdaptiveReportState(Math.max(0, nextPendingStep - 1));
  const gapNote = report.unknownGaps.length > 0 ? ` · ${report.unknownGaps.length} en libreta` : '';
  return {
    badge: `${report.phaseBadge}${gapNote}`,
    headline: `Bloque automático de ${report.autoBlockMinutes} min listo para ${topicShort}.`,
    actionLabel: `⚡ Empezar (${report.autoBlockMinutes}m)`,
    actionStep: nextPendingStep,
  };
}








