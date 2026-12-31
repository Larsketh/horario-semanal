import { lsGet, lsSet } from './storage';
import { getTodayYmd } from './delayTracker';

export type DayScenarioId =
  | 'all_nighter'
  | 'woke_late'
  | 'outing'
  | 'power_outage'
  | 'unwell'
  | 'noise_visitors';

export interface ActiveDayAdaptation {
  wokeUpAtMin?: number;
  dateYmd: string;
  scenario: DayScenarioId;
  title: string;
  emoji: string;
  activatedAtMin: number;
  resumeAtMin: number;
  waitingReturn?: boolean;
  returnedAtMin?: number;
  wakeDiagnosis?: { badge: string; message: string; reward: string };
  planSteps: { time: string; category: string; action: string; detail: string }[];
  scienceRule: string;
}

export interface SleepLogEntry {
  dateYmd: string;
  wakeMin: number;
  targetBedMin: number;
}

const KEY = 'day_adapter_v1';
const SLEEP_KEY = 'sleep_tracker_v1';

export function fmtMin(totalMin: number): string {
  const clamped = Math.min(23 * 60 + 50, Math.max(0, Math.round(totalMin)));
  const h = Math.floor(clamped / 60);
  const m = String(clamped % 60).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${ampm}`;
}

export function getWeeklySleepSummary(): {
  validDaysCount: number;
  avgWakeLabel: string;
  recommendedBedLabel: string;
  recommendedWakeLabel: string;
  weeklyTip: string;
} {
  const logs = lsGet<SleepLogEntry[]>(SLEEP_KEY, []);
  const recent = logs.slice(-7);
  if (recent.length === 0) {
    return {
      validDaysCount: 0,
      avgWakeLabel: 'Sin registros aún',
      recommendedBedLabel: '10:30 PM',
      recommendedWakeLabel: '7:00 AM',
      weeklyTip: 'Registra tu despertar a tiempo para calcular tu ajuste semanal gradual (-30 min/sem).',
    };
  }
  const avgWake = Math.round(recent.reduce((acc, x) => acc + x.wakeMin, 0) / recent.length);
  const targetWake = 7 * 60;
  const diff = Math.max(0, avgWake - targetWake);
  const stepBack = diff > 0 ? Math.min(diff, 30) : 0;
  const nextWake = Math.max(targetWake, avgWake - stepBack);
  const nextBed = Math.max(21 * 60 + 30, 22 * 60 + 30 - stepBack);

  return {
    validDaysCount: recent.length,
    avgWakeLabel: fmtMin(avgWake),
    recommendedBedLabel: fmtMin(nextBed),
    recommendedWakeLabel: fmtMin(nextWake),
    weeklyTip:
      diff <= 15
        ? '¡Ritmo biológico estable! Mantén tu horario fijo de 10:30 PM a 7:00 AM.'
        : `Promedio actual: ${fmtMin(avgWake)}. Esta semana adelanta 30 min: acuéstate a las ${fmtMin(nextBed)} para despertar a las ${fmtMin(nextWake)}.`,
  };
}

function recordValidWake(wakeMin: number): void {
  const today = getTodayYmd();
  const logs = lsGet<SleepLogEntry[]>(SLEEP_KEY, []).filter((x) => x.dateYmd !== today);
  logs.push({ dateYmd: today, wakeMin, targetBedMin: 22 * 60 + 30 });
  lsSet(SLEEP_KEY, logs.slice(-28));
}

export function getWakeDiagnosis(wakeMin: number): { badge: string; message: string; reward: string } {
  if (wakeMin < 7 * 60) {
    return {
      badge: '🌟 Madrugador Élite (Excelente)',
      message: 'Ganaste ventaja antes de que empiece el día. Tu corteza prefrontal está fresca para el tema nuevo.',
      reward: 'Premio hoy: +20 min libres extra y descanso nocturno garantizado al cerrar tus bloques.',
    };
  }
  if (wakeMin <= 8 * 60 + 30) {
    return {
      badge: '✅ Horario Ideal (Alineado)',
      message: 'Tu reloj circadiano está perfectamente sincronizado. Cumple tus bloques normales sin prisas.',
      reward: 'Premio hoy: Bloque libre completo en la noche con conciencia 100% limpia.',
    };
  }
  if (wakeMin <= 11 * 60 + 30) {
    return {
      badge: '⚡ Reajuste Inteligente (Recuperable)',
      message: 'Dormiste un poco más o recuperaste ciclos de 90 min. Ya comprimimos limpieza y reacomodamos estudio para no atrasarte de tema.',
      reward: 'Premio hoy: 30 min libres antes de dormir si completas tus 2 sesiones adaptadas.',
    };
  }
  return {
    badge: '⚠️ Despertar Muy Tarde (Alerta Constructiva)',
    message: 'Se fue la mañana, pero cero culpa: hidratación + comida + 2 bloques intensos de 30 min salvan el tema de hoy. Hoy acuéstate 30 min antes.',
    reward: 'Premio hoy: Descanso reparador puntual a las 10:00 PM tras salvar tu tema diario.',
  };
}

export function getTodayAdaptation(): ActiveDayAdaptation | null {
  const saved = lsGet<ActiveDayAdaptation | null>(KEY, null);
  if (!saved || saved.dateYmd !== getTodayYmd()) return null;
  return saved;
}

export function clearTodayAdaptation(): void {
  try { localStorage.removeItem(KEY); } catch {}
}

function buildScheduleFromMoment(startMin: number, mode: 'recovery' | 'late' | 'return', extraNote: string) {
  const afterTransition = startMin + 15;
  const s1End = Math.min(21 * 60, afterTransition + 30);
  const cleanEnd = Math.min(21 * 60 + 15, s1End + 15);
  const afternoonStart = Math.max(cleanEnd + 15, 17 * 60);
  const s2End = Math.min(21 * 60 + 45, afternoonStart + 30);

  return [
    {
      time: `${fmtMin(startMin)} – ${fmtMin(afterTransition)}`,
      category: '💧 Transición (15 min)',
      action: 'Agua + Luz solar + Aseo (Eliminar inercia del sueño)',
      detail: 'No empieces a estudiar en el minuto 0: hidrátate y activa tu alerta natural primero.',
    },
    {
      time: `${fmtMin(afterTransition)} – ${fmtMin(s1End)}`,
      category: '📚 Estudio Bloque 1 (30 min)',
      action: mode === 'recovery' ? 'Repaso ligero + Prueba Anti-Ilusión' : 'Tema del día: Teoría Visual + Hoja en Blanco',
      detail: 'Enfocado sin distracciones para no atrasarte ni un solo paso del temario.',
    },
    {
      time: `${fmtMin(s1End)} – ${fmtMin(cleanEnd)}`,
      category: '🧹 Casa + Salud (15 min)',
      action: 'Limpieza rápida del día + Estiramiento suave (10–15 min)',
      detail: 'Versión compacta para mantener la casa ordenada y proteger tus comidas principales.',
    },
    {
      time: `${fmtMin(afternoonStart)} – ${fmtMin(s2End)}`,
      category: '🎮 Estudio Bloque 2 (30 min)',
      action: 'Niveles 1 al 5 (Portal del End) + Repaso en frío',
      detail: extraNote,
    },
    {
      time: '10:00 PM – 10:30 PM',
      category: '🏆 Premio + Dormir Puntual',
      action: '25 min de Premio Libre + Acostarte puntual (10:30 PM)',
      detail: 'Anclaje circadiano fijo para reiniciar mañana con máxima energía.',
    },
  ];
}

export function activateDayAdaptation(scenario: DayScenarioId): ActiveDayAdaptation {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  if (scenario === 'all_nighter') {
    const sleepCyclesMin = nowMin < 12 * 60 ? 180 : 90;
    const wakeEst = nowMin + sleepCyclesMin;
    const full: ActiveDayAdaptation = {
      dateYmd: getTodayYmd(),
      scenario,
      emoji: '😴',
      title: `Me amanecí · Sueño reparador (${sleepCyclesMin === 180 ? '2 ciclos = 3h' : '1 ciclo = 90m'})`,
      activatedAtMin: nowMin,
      resumeAtMin: wakeEst,
      waitingReturn: true,
      planSteps: [
        {
          time: `${fmtMin(nowMin)} – ${fmtMin(wakeEst)}`,
          category: '🛌 Sueño Reparador (Ciclos de 90 min)',
          action: `Dormir ${sleepCyclesMin === 180 ? '3 horas exactas (2 ciclos NREM+REM)' : '90 min exactos (1 ciclo)'}`,
          detail: 'Pon alarma exacta al final del ciclo para limpiar adenosina sin despertar aturdido y pulsa "Ya desperté" al abrir los ojos.',
        },
        ...buildScheduleFromMoment(wakeEst, 'recovery', 'Sesión ligera de velocidad sin fatiga mental.'),
      ],
      scienceRule: 'Trasnochar satura la adenosina cerebral; dormir en múltiplos exactos de 90 min limpia la fatiga sin impedir que tengas sueño a las 10:30 PM.',
    };
    lsSet(KEY, full);
    return full;
  }

  if (scenario === 'woke_late') {
    recordValidWake(nowMin);
    const diag = getWakeDiagnosis(nowMin);
    const full: ActiveDayAdaptation = {
      dateYmd: getTodayYmd(),
      scenario,
      emoji: '⏰',
      title: `Desperté tarde (${fmtMin(nowMin)}) · Reajuste Total`,
      activatedAtMin: nowMin,
      resumeAtMin: nowMin + 15,
      returnedAtMin: nowMin,
      wakeDiagnosis: diag,
      planSteps: buildScheduleFromMoment(nowMin, 'late', 'Mantiene tu avance diario al 100% sin tocar tu hora de dormir.'),
      scienceRule: 'Reorganizar todas las tareas desde el minuto actual evita el efecto "todo o nada" y salva tu avance diario.',
    };
    lsSet(KEY, full);
    return full;
  }

  if (scenario === 'outing') {
    const full: ActiveDayAdaptation = {
      dateYmd: getTodayYmd(),
      scenario,
      emoji: '🚶',
      title: 'Salida / Trámite en curso (Pausa automática)',
      activatedAtMin: nowMin,
      resumeAtMin: nowMin + 60,
      waitingReturn: true,
      planSteps: [
        {
          time: `Desde ${fmtMin(nowMin)}`,
          category: '🚶 Fuera de casa (Sin penalización)',
          action: 'Reloj pausado · Repaso mental pasivo en el trayecto',
          detail: 'Cuando regreses a casa, pulsa el botón "🏠 Ya volví" arriba y la página calculará sola el resto de tu día.',
        },
      ],
      scienceRule: 'Evocar conceptos mentalmente durante trayectos refuerza la memoria sin necesidad de pantalla.',
    };
    lsSet(KEY, full);
    return full;
  }

  const staticConfigs: Record<'power_outage' | 'unwell' | 'noise_visitors', Omit<ActiveDayAdaptation, 'dateYmd' | 'activatedAtMin'>> = {
    power_outage: {
      scenario: 'power_outage',
      emoji: '⚡',
      title: 'Corte de luz / Sin internet (Modo Papel)',
      resumeAtMin: nowMin,
      planSteps: [
        { time: 'Ahora (Sin electricidad)', category: '📝 Estudio Offline', action: 'Hoja en Blanco en cuaderno físico (25 min)', detail: 'Reconstruye fórmulas y ejemplos en papel sin gastar batería de la laptop.' },
        { time: 'Seguido (15 min)', category: '🧹 Casa + Movimiento', action: 'Limpieza del día + Calistenia sin pantallas', detail: 'Aprovecha el corte de luz para dejar lista tu tarea de casa.' },
        { time: 'Al volver la luz', category: '🐉 Validación', action: 'Entrar a Niveles 1–5 y cerrar el Portal del End', detail: 'Con lo practicado en papel aprobarás rápido.' },
      ],
      scienceRule: 'Escribir a mano activa la memoria motora y retiene hasta 30% más que solo leer en pantalla.',
    },
    unwell: {
      scenario: 'unwell',
      emoji: '🤒',
      title: 'Malestar / Calor fuerte (Protección de Salud)',
      resumeAtMin: nowMin + 30,
      planSteps: [
        { time: `${fmtMin(nowMin)} – ${fmtMin(nowMin + 45)}`, category: '💧 Salud Primero', action: 'Reposo, agua fresca y pausa de ejercicio intenso', detail: 'Se suspende el entrenamiento físico y la limpieza pesada hoy.' },
        { time: 'Cuando baje el malestar', category: '🛡️ Mínimo Viable (15 min)', action: '1 lectura corta + 3 tarjetas suaves sin cronómetro', detail: 'Mantiene tu racha viva sin agotar tu energía.' },
      ],
      scienceRule: 'Con malestar físico la corteza prefrontal reduce su capacidad; descansar acelera la recuperación para mañana.',
    },
    noise_visitors: {
      scenario: 'noise_visitors',
      emoji: '🏠',
      title: 'Visitas / Bulla (Aislamiento Cognitivo)',
      resumeAtMin: nowMin,
      planSteps: [
        { time: 'Mientras haya bulla', category: '🎧 Práctica Mecánica', action: 'Niveles 1 al 4 con audífonos (25 min)', detail: 'Ejercicios rápidos donde no necesitas leer textos largos.' },
        { time: 'Noche en silencio', category: '📖 Teoría Profunda', action: 'Lectura única + Prueba Anti-Ilusión (25 min)', detail: 'Aplica la teoría cuando la casa esté tranquila.' },
      ],
      scienceRule: 'El ruido verbal interfiere con la lectura comprensiva, pero no bloquea la práctica mecánica ya conocida.',
    },
  };

  const full: ActiveDayAdaptation = {
    ...staticConfigs[scenario],
    dateYmd: getTodayYmd(),
    activatedAtMin: nowMin,
  };
  lsSet(KEY, full);
  return full;
}

export function confirmArrivalOrWake(hasAlreadyStartedActivity: boolean): ActiveDayAdaptation | null {
  const current = getTodayAdaptation();
  if (!current || !current.waitingReturn) return current;
  if (hasAlreadyStartedActivity) return current;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  if (current.scenario === 'all_nighter') {
    recordValidWake(nowMin);
    const diag = getWakeDiagnosis(nowMin);
    const updated: ActiveDayAdaptation = {
      ...current,
      waitingReturn: false,
      returnedAtMin: nowMin,
      resumeAtMin: nowMin + 15,
      wakeDiagnosis: diag,
      title: `Desperté a las ${fmtMin(nowMin)} · Día Reorganizado`,
      planSteps: buildScheduleFromMoment(nowMin, 'recovery', 'Bloque adaptado tras sueño reparador.'),
    };
    lsSet(KEY, updated);
    return updated;
  }

  const awayMins = Math.max(10, nowMin - current.activatedAtMin);
  const updated: ActiveDayAdaptation = {
    ...current,
    waitingReturn: false,
    returnedAtMin: nowMin,
    resumeAtMin: nowMin + 15,
    title: `Volví a las ${fmtMin(nowMin)} (${Math.round((awayMins / 60) * 10) / 10} h fuera) · Reorganizado`,
    planSteps: buildScheduleFromMoment(nowMin, 'return', 'Recupera tus bloques pendientes sin afectar tu hora de dormir.'),
  };
  lsSet(KEY, updated);
  return updated;
}

export function getTodayWakeRecord(): SleepLogEntry | null {
  const today = getTodayYmd();
  const logs = lsGet<SleepLogEntry[]>(SLEEP_KEY, []);
  return logs.find((x) => x.dateYmd === today) ?? null;
}

export function registerDailyWakeNow(hasStartedWork: boolean): {
  status: 'recorded' | 'already' | 'forgotten';
  wakeLabel: string;
  adaptation: ActiveDayAdaptation | null;
  diagnosis?: { badge: string; message: string; reward: string };
} {
  const existing = getTodayWakeRecord();
  if (existing) {
    return { status: 'already', wakeLabel: fmtMin(existing.wakeMin), adaptation: getTodayAdaptation() };
  }

  const current = getTodayAdaptation();
  if (current && current.waitingReturn) {
    const updated = confirmArrivalOrWake(false);
    const rec = getTodayWakeRecord();
    return {
      status: 'recorded',
      wakeLabel: rec ? fmtMin(rec.wakeMin) : fmtMin(new Date().getHours() * 60 + new Date().getMinutes()),
      adaptation: updated,
      diagnosis: updated?.wakeDiagnosis,
    };
  }

  if (hasStartedWork) {
    return { status: 'forgotten', wakeLabel: '', adaptation: current };
  }

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  recordValidWake(nowMin);
  const diag = getWakeDiagnosis(nowMin);

  if (nowMin > 8 * 60 + 30) {
    const adapted: ActiveDayAdaptation = {
      dateYmd: getTodayYmd(),
      scenario: 'woke_late',
      emoji: '⏰',
      title: `Desperté a las ${fmtMin(nowMin)} · Día Reorganizado`,
      activatedAtMin: nowMin,
      resumeAtMin: nowMin + 15,
      returnedAtMin: nowMin,
      wakeDiagnosis: diag,
      planSteps: buildScheduleFromMoment(nowMin, 'late', 'Bloque adaptado para no atrasarte de tema hoy.'),
      scienceRule: 'Reanclar el horario desde tu despertar real evita el efecto "todo o nada" y salva tu avance diario.',
    };
    lsSet(KEY, adapted);
    return { status: 'recorded', wakeLabel: fmtMin(nowMin), adaptation: adapted, diagnosis: diag };
  }

  return { status: 'recorded', wakeLabel: fmtMin(nowMin), adaptation: current, diagnosis: diag };
}

export function getAdaptedCellOverride(
  rawAdaptation: ActiveDayAdaptation | null,
  startMin: number,
  endMin: number,
  originalTag: string
): { emoji: string; title: string; subtitle: string; isAdapted: boolean } | null {
  const adaptation = resolveLiveAdaptation(rawAdaptation);
  if (!adaptation) return null;

  // Proteger comidas principales y hora límite de dormir (10:30 PM)
  if (originalTag === 'meal') return null;
  if (startMin >= 22 * 60 + 30) {
    const summary = getWeeklySleepSummary();
    return {
      emoji: '🌙',
      title: `DORMIR (${summary.recommendedBedLabel})`,
      subtitle: `Meta semanal: despertar ${summary.recommendedWakeLabel}`,
      isAdapted: true,
    };
  }

  // Buscar el paso adaptado que cae dentro de esta franja horaria
  // Bloque propio AM de Ratas (7:45 - 8:00 AM): si estabas durmiendo hasta más tarde, se reubica al despertar
  if (startMin === 465 && adaptation.resumeAtMin > 480) {
    return {
      emoji: '🐀',
      title: 'Ratas · Toma AM (Al despertar)',
      subtitle: `Reubicado a las ${fmtMin(adaptation.resumeAtMin)} · Bolita bebederos + ~8–10g/rata base casera`,
      isAdapted: true,
    };
  }
  if (adaptation.scenario === 'all_nighter') {
    const sleepEnd = adaptation.resumeAtMin;
    const wakeRec = getTodayWakeRecord(); const isSleeping = adaptation.waitingReturn && !wakeRec; if (isSleeping) {
      if (startMin < sleepEnd) {
        return {
          emoji: '😴',
          title: 'Sueño Reparador (Ciclos 90m)',
          subtitle: `Descansar hasta ${fmtMin(sleepEnd)} · Pulsa "Ya desperté" al levantarte`,
          isAdapted: true,
        };
      }
      if (startMin >= sleepEnd && startMin < sleepEnd + 30) {
        return {
          emoji: '🌅',
          title: 'Despertar + Agua + Desayuno',
          subtitle: '20 min agua + desayuno ligero antes de estudiar',
          isAdapted: true,
        };
      }
    } else {
            const wokeAt = wakeRec ? wakeRec.wakeMin : (adaptation.returnedAtMin ?? sleepEnd);
      const bfastEnd = wokeAt + 25;
      const study1End = Math.min(endMin, bfastEnd + 25);
      const pause1End = Math.min(endMin, study1End + 15);
      const study2End = Math.min(endMin, pause1End + 25);

      if (endMin <= wokeAt) {
        return {
          emoji: '😴',
          title: 'Descanso Completado',
          subtitle: `Despertaste a las ${fmtMin(wokeAt)}`,
          isAdapted: true,
        };
      }
      if (startMin <= wokeAt && endMin > wokeAt) {
        const hasSecondStudy = study2End - pause1End >= 20;
        return {
          emoji: '🌅',
          title: `Recuperación Activa (${fmtMin(wokeAt)})`,
          subtitle: hasSecondStudy
            ? `${fmtMin(wokeAt)} Desayuno → ${fmtMin(bfastEnd)} Estudio 1 → ${fmtMin(pause1End)} Estudio 2`
            : `${fmtMin(wokeAt)} Desayuno → ${fmtMin(bfastEnd)} Estudio 1`,
          isAdapted: true,
        };
      }
    }
    if (originalTag === 'study') {
      const sEnd = Math.min(endMin, startMin + 25);
      return {
        emoji: '⚡',
        title: 'Estudio Express (25 min)',
        subtitle: 'Niveles 1–5 sin saturarte',
        isAdapted: true,
      }
  }
    if (originalTag === 'exercise') {
      return {
        emoji: '🧹',
        title: 'Limpieza',
        subtitle: 'Tareas prioritarias de hoy antes de ducharte',
        isAdapted: true,
      };
    }
    if (startMin === 1090) {
      return {
        emoji: '🛋️',
        title: 'Tiempo Libre',
        subtitle: 'Descanso tras limpiar antes de ducha',
        isAdapted: true,
      };
    }
    if (startMin === 1110) {
      return {
        emoji: '🚿',
        title: 'Ducha Fresca',
        subtitle: 'Quitar sudor + ropa limpia',
        isAdapted: true,
      };
    }
  }

  if (adaptation.scenario === 'woke_late') {
    const wakeRec = getTodayWakeRecord();
    const wakeAt = wakeRec ? wakeRec.wakeMin : (adaptation.returnedAtMin ?? adaptation.activatedAtMin);
    if (endMin <= wakeAt) {
      return {
        emoji: '⏭️',
        title: 'Pasó antes de despertar',
        subtitle: `Despertaste a las ${fmtMin(wakeAt)}`,
        isAdapted: true,
      };
    }
    if (startMin <= wakeAt && endMin > wakeAt) {
      return {
        emoji: '🌅',
        title: `Recuperación Activa (${fmtMin(wakeAt)})`,
        subtitle: 'Arranque dinámico desde que despertaste · Luego sigue tu día normal',
        isAdapted: true,
      };
    }
    if (wakeAt > 540 && startMin === 1090) {
      return {
        emoji: '🧹',
        title: 'Limpieza',
        subtitle: 'Tareas prioritarias (20 min) en lugar de Tiempo Libre',
        isAdapted: true,
      };
    }
    return null;
  }

  if (adaptation.scenario === 'outing') {
    const wakeAt = adaptation.returnedAtMin ?? adaptation.activatedAtMin;
    if (endMin <= wakeAt) {
      return {
        emoji: '⏭️',
        title: 'Fuera de casa (Pausado)',
        subtitle: 'Sin penalización de racha',
        isAdapted: true,
      };
    }
  }

  if (adaptation.scenario === 'power_outage' && originalTag === 'study') {
    return {
      emoji: '📝',
      title: 'Modo Cuaderno en Papel',
      subtitle: 'Hoja en Blanco offline · Test al volver luz',
      isAdapted: true,
    };
  }

  if (adaptation.scenario === 'unwell') {
    if (originalTag === 'exercise' || originalTag === 'clean') {
      return {
        emoji: '💧',
        title: 'Reposo y Hidratación',
        subtitle: 'Pausado hoy por cuidado de salud',
        isAdapted: true,
      };
    }
    if (originalTag === 'study') {
      return {
        emoji: '🛡️',
        title: 'Mínimo Viable (15 min)',
        subtitle: 'Lectura suave sin cronómetro',
        isAdapted: true,
      };
    }
  }

  if (adaptation.scenario === 'noise_visitors' && originalTag === 'study') {
    return {
      emoji: startMin < 18 * 60 ? '🎧' : '📖',
      title: startMin < 18 * 60 ? 'Niveles 1–4 con Audífonos' : 'Teoría en Silencio Nocturno',
      subtitle: startMin < 18 * 60 ? 'Práctica mecánica resistente a bulla' : 'Lectura profunda tranquila',
      isAdapted: true,
    };
  }

  return null;
}

export function resolveLiveAdaptation(adaptation: ActiveDayAdaptation | null): ActiveDayAdaptation | null {
  if (!adaptation || adaptation.dateYmd !== getTodayYmd()) return null;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const todayWakeRec = getTodayWakeRecord();
  if (adaptation.scenario === 'all_nighter' && todayWakeRec) {
    const wokeStr = fmtMin(todayWakeRec.wakeMin);
    return {
      ...adaptation,
      waitingReturn: false,
      returnedAtMin: todayWakeRec.wakeMin,
      resumeAtMin: todayWakeRec.wakeMin,
      title: `Recuperación Activa · Despertaste ${wokeStr}`,
      emoji: '🌅',
      scienceRule: `Despertaste a las ${wokeStr}. Horario reajustado automáticamente al minuto actual con bloques ligeros de 25 min.`,
    };
  }

  if (adaptation.scenario === 'all_nighter' && adaptation.waitingReturn && !todayWakeRec) {
    // Si aún no has dormido o sigues descansando, ajusta dinámicamente hasta un máximo seguro de 11:00 AM (660 min)
    const effectiveStart = Math.max(adaptation.activatedAtMin, nowMin);
    const dynamicSleepEnd = nowMin < adaptation.resumeAtMin
      ? effectiveStart + (nowMin < 12 * 60 ? 180 : 90)
      : Math.min(11 * 60, Math.max(adaptation.resumeAtMin, nowMin + 15));

    return {
      ...adaptation,
      resumeAtMin: dynamicSleepEnd,
      title: `Me amanecí · Sueño reparador hasta ${fmtMin(dynamicSleepEnd)} (en vivo)`,
      planSteps: [
        {
          time: `${fmtMin(effectiveStart)} – ${fmtMin(dynamicSleepEnd)}`,
          category: '🛌 Sueño Reparador Automático',
          action: `Descansar hasta ${fmtMin(dynamicSleepEnd)} (tope máx. 11:00 AM para salvar tu noche)`,
          detail: 'El horario se va ajustando solo con el reloj actual; al despertar solo sigue el siguiente bloque.',
        },
        ...buildScheduleFromMoment(dynamicSleepEnd, 'recovery', 'Bloque ligero recalculado automáticamente según tu hora real.'),
      ],
    };
  }

  if (adaptation.scenario === 'outing' && adaptation.waitingReturn) {
    const liveReturn = Math.max(adaptation.resumeAtMin, nowMin);
    return {
      ...adaptation,
      resumeAtMin: liveReturn,
      title: `Salida en curso · Reajuste automático desde ${fmtMin(liveReturn)}`,
      planSteps: [
        {
          time: `${fmtMin(adaptation.activatedAtMin)} – ${fmtMin(liveReturn)}`,
          category: '🚶 Fuera de casa (En vivo)',
          action: 'Reloj pausado · Se recalcula solo cada minuto',
          detail: 'Apenas regreses o pulses "Volver a horario normal", retomas sin atraso.',
        },
        ...buildScheduleFromMoment(liveReturn, 'return', 'Reacomodado en tiempo real según la hora actual.'),
      ],
    };
  }

  return adaptation;
}













