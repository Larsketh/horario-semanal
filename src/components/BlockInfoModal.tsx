import { getTodayAdaptation } from '../utils/dayAdapter';
/**
 * [GUÍA] CARTEL DE DETALLE POR BLOQUE
 * - Muestra el día (Día 1, Día 2...), hora en AM/PM, tareas de limpieza o descripción del bloque.
 */
import React, { useState, useEffect } from 'react';
import { getActiveScheduleState } from '../utils/scheduleData';

export interface SelectedBlockData {
  colIdx: number; dayName: string; startMin: number; endMin: number;
  timeLabel: string; emoji: string; title: string; subtitle?: string;
  isStudy: boolean; rawCellTitle: string;
}

interface BlockInfoModalProps {
  block: SelectedBlockData | null; isCurrentWeek: boolean; onClose: () => void;
  onEnterStudy: (colIdx: number, startMin: number, timeLabel: string, dayName: string, rawCellTitle: string) => void;
}

const MARVIN_TASKS: Record<number, string[]> = {
  0: ['🍽️ 1. Remojar trastes (cena)', '🧺 2. Ordenar mesas cocina', '🚿 3. Baño 1er piso completo', '🧹 4. Trapear sala con clorox (final)'],
  1: ['🍽️ 1. Remojar trastes (almuerzo)', '🪟 2. Ventanas cocina (arriba)', '🪑 3. Limpiar mesa (cena)', '🧽 4. Trapear cocina (final)'],
  2: ['🔥 1. Remojar estufa (grasa)', '🏠 2. Limpiar 3er piso (arriba)', '🚿 3. Baño 1er piso completo', '🌿 4. Patio cocina (al final)'],
  3: ['🍽️ 1. Remojar trastes (cena)', '🪟 2. Ventanas sala (arriba)', '🚿 3. Baño 1er piso completo', '🧹 4. Trapear sala con clorox (final)'],
  4: ['🍽️ 1. Remojar trastes (almuerzo)', '🪜 2. Escaleras y pasadizo (arriba → abajo)', '🪑 3. Limpiar mesa (cena)', '🧽 4. Trapear cocina (final)'],
  5: ['🔥 1. Remojar estufa (grasa)', '🛏️ 2. Lavar y acomodar fundas', '🪑 3. Limpiar mesa (cena)', '🚿 4. Baño 1er piso completo (final)'],
  6: ['🍽️ 1. Remojar trastes (cena)', '🧺 2. Ordenar mesas cocina', '🚿 3. Baño 1er piso completo', '🧹 4. Trapear sala con clorox (final)'],
};

interface RatDayPlan {
  proteinTag: string;
  amBase: string;
  pmProtein: string;
  reward: string;
}

const RAT_WEEKLY_PLAN: Record<number, RatDayPlan> = {
  0: { proteinTag: '🥚 Lunes · Huevo', amBase: 'Avena o arroz cocido', pmProtein: '~5–6 g huevo sancochado', reward: '1–2 girasol' },
  1: { proteinTag: '🌱 Martes · Lentejas', amBase: 'Fideos o arroz cocido', pmProtein: '~5–6 g lentejas cocidas', reward: '1 girasol' },
  2: { proteinTag: '🍗 Miércoles · Pollo', amBase: 'Arroz o avena cocida', pmProtein: '~4–5 g pollo sin sal', reward: '1–2 girasol' },
  3: { proteinTag: '🌱 Jueves · Arvejas', amBase: 'Avena o camote cocido', pmProtein: '~5–6 g arvejas cocidas', reward: 'Trocito choclo' },
  4: { proteinTag: '🥚 Viernes · Huevo', amBase: 'Papa o arroz cocido', pmProtein: '~5–6 g huevo sancochado', reward: '1–2 girasol' },
  5: { proteinTag: '🌱 Sábado · Frijol', amBase: 'Fideos o papa cocida', pmProtein: '~5–6 g frijol cocido', reward: 'Trocito plátano' },
  6: { proteinTag: '🐟 Domingo · Pescado', amBase: 'Avena o arroz cocido', pmProtein: '~4–5 g pescado sin espinas', reward: '1–2 girasol' },
};

function getBlockDescription(block: SelectedBlockData): string {
  const t = block.title;
  if (t.includes('Botar Basura')) return '🗑️ Sacar todas las bolsas de basura juntos a partir de las 10:00 PM para evitar moscas y malos olores.';
  if (t.includes('Ollas')) return '🍽️ Al terminar de almorzar, lavar las ollas del almuerzo y limpiar los gabinetes.';
  if (t.includes('Lavar Sábanas')) return '🧺 Poner las sábanas en la lavaseca (ciclo lavado + secado) para dejarlas listas y limpias.';
  if (t.includes('Calistenia')) return `💪 Rutina física (${block.subtitle || 'Fuerza + Core'}) · Hidrátate bien antes y después.`;
  if (t.includes('Ducha')) return '🚿 Ducha fresca para quitar el sudor, refrescarte y ponerte ropa limpia.';
  if (t.includes('Sueño Reparador')) return '😴 Descansa en ciclos de 90 min (3 h o máx. 4.5 h). Pon tu alarma lejos de la cama para no dormir hasta la tarde.';
    if (t.includes('Recuperación Activa')) {
    const wokeMatch = t.match(/\(([^)]+)\)/);
    const wokeStr = wokeMatch ? wokeMatch[1] : '10:52 AM';
    return `📋 Secuencia ordenada desde que despertaste (${wokeStr}):\n• +0 a 25 min: Agua + luz natural + desayuno ligero\n• +25 a 50 min: Estudio 1 (25 min · Teoría y Patrón)\n• +50 a 65 min: Pausa corta e hidratación (15 min)\n• +65 a 90 min: Estudio 2 (25 min · Niveles 1–5)\n• Resto hasta 1:00 PM: Descanso previo al almuerzo`;
  }
  if (t.includes('Agua + Luz')) return '🌅 Bebe 2 vasos de agua, recibe luz natural y come un desayuno ligero (proteína/fruta, sin grasas pesadas) antes de estudiar.';
  if (t.includes('Bloque Express')) return '⚡ Sesión corta de arranque (25–30 min): lee la teoría, haz los Niveles 1–3 y detente sin saturarte.';
  if (t.includes('Modo Papel')) return '⚡ Sin luz o internet: estudia con cuaderno y lápiz en hoja en blanco.';
  if (t.includes('Salud Primero')) return '🤒 Prioriza tu recuperación: hidrátate, descansa y haz solo 15 min suaves si te sientes bien.';
  if (t.includes('Ratas')) return 'Pesar en CRUDO antes de cocinar (sin sal ni aderezos · repartir ~45% hembra / ~55% macho):';
  if (t.includes('Despertar')) return '🌅 Abrir ventana, ducha rápida de 5 min para activar el cuerpo y tomar desayuno.';
  if (t.includes('Almuerzo')) return '🍲 Almorzar tranquilo, hidratarte y descansar lejos del calor.';
  if (t.includes('Cena')) return '🍽️ Cenar ligero y mantener el orden en la mesa.';
  if (t.includes('Pausa')) return '💧 Tomar un vaso de agua, estirar piernas y descansar la vista 20 min.';
  if (t.includes('Snack')) return '🍎 Comer algo fresco y descansar antes de cenar.';
  if (t.includes('Higiene') || t.includes('Enjuague')) return '🪥 Lavarse los dientes, refrescarse la cara y dejar lista la cama.';
  if (t.includes('DORMIR')) return '💤 Acostarte a las 10:30 PM en cuarto ventilado y sin pantallas para consolidar lo aprendido.';
  if (t.includes('Libre')) { const adapt = getTodayAdaptation(); const noWorkout = adapt && (adapt.scenario === 'all_nighter' || adapt.scenario === 'unwell'); const sub = noWorkout ? (block.subtitle || 'Descanso').replace('Respiro post-entreno', 'Descanso tras limpiar') : (block.subtitle || 'Descanso'); return `🎮 Tiempo libre (${sub}) · Relájate y recarga energía.`; }
  return block.subtitle || block.title;
}

export const BlockInfoModal: React.FC<BlockInfoModalProps> = ({ block, isCurrentWeek, onClose, onEnterStudy }) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [reason, setReason] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [startIso] = useState<string>(() => {
    const d = new Date();
    const todayIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    try {
      const saved = localStorage.getItem('schedule_start_date_v1');
      if (saved) return saved;
      localStorage.setItem('schedule_start_date_v1', todayIso);
    } catch {}
    return todayIso;
  });

  useEffect(() => {
    if (!block) return;
    setNow(new Date()); setReason(''); setSavedNotice(false);
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, [block]);

  if (!block) return null;

  const [y, m, d] = startIso.split('-').map(Number);
  const planDayNumber = Math.max(1, Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(y, (m || 1) - 1, d || 1).getTime()) / 86400000) + 1);
  const active = getActiveScheduleState(now);
  const todayCol = active.colIndex;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const isToday = isCurrentWeek && block.colIdx === todayCol;
  const durationMins = block.startMin === 1350 ? 510 : Math.max(5, block.endMin - block.startMin);

  const fmtAmPm = (totalM: number) => {
    const h24 = Math.floor(totalM / 60) % 24;
    const min = String(totalM % 60).padStart(2, '0');
    return `${h24 % 12 === 0 ? 12 : h24 % 12}:${min} ${h24 >= 12 ? 'PM' : 'AM'}`;
  };
  const startAmPm = fmtAmPm(block.startMin);
  const nowAmPm = fmtAmPm(nowMins);
  const relDays = block.colIdx - todayCol;
  const dayTag = `Día ${planDayNumber} · `;

  let statusText = `📅 ${dayTag}${block.dayName} · ${startAmPm} (ahora es ${nowAmPm})`;
  let statusColor = 'border-[#3b285c] bg-[#1e1830] text-[#c4b5fd]';
  let lateMins = 0;

  if (isToday) {
    if ((nowMins >= block.startMin && nowMins < block.endMin) || (block.startMin === 1350 && nowMins < 420)) {
      const rem = block.startMin === 1350 && nowMins < 420 ? 420 - nowMins : block.endMin - nowMins;
      statusText = `🟢 ${dayTag}EN CURSO (${startAmPm}) · Quedan ${rem} min`;
      statusColor = 'border-emerald-500/40 bg-emerald-950/45 text-emerald-200';
    } else if (nowMins >= block.endMin) {
      const ago = nowMins - block.startMin;
      statusText = `⏰ ${dayTag}Ya pasó hoy (${startAmPm} · hace ${ago} min)`;
      statusColor = 'border-rose-500/45 bg-rose-950/45 text-rose-200';
      lateMins = ago;
    } else {
      const diffM = block.startMin - nowMins;
      const hrs = Math.floor(diffM / 60), mins = diffM % 60;
      statusText = `⏳ ${dayTag}Hoy ${block.dayName} a las ${startAmPm} (faltan ${hrs > 0 ? `${hrs}h ${mins}m` : `${mins} min`})`;
      statusColor = 'border-amber-500/40 bg-amber-950/35 text-amber-200';
    }
  } else if (isCurrentWeek) {
    statusText = relDays === 1 ? `📅 ${dayTag}Mañana (${block.dayName}) a las ${startAmPm} · Ahora es ${nowAmPm}` : `📅 ${dayTag}${block.dayName} (${startAmPm}) · Ahora es ${nowAmPm}`;
  }

  const handleSaveDelay = () => {
    const clean = reason.trim();
    if (!clean) return;
    try {
      const key = 'study_notes_v1';
      const prev = JSON.parse(localStorage.getItem(key) || '[]');
      localStorage.setItem(key, JSON.stringify([{ id: `delay-${Date.now()}`, title: `⏰ Motivo (${block.dayName} ${startAmPm} · ${block.title})`, content: `${clean}${lateMins > 0 ? ` (retraso de ${lateMins} min)` : ''}`, updatedAt: new Date().toISOString() }, ...(Array.isArray(prev) ? prev : [])]));
    } catch {}
    setSavedNotice(true); setReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-[#342e4a] bg-[#181524] p-5 text-[#f4f1ea] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#f472b6]">{block.dayName} · {block.timeLabel} ({durationMins} MIN)</p>
            <h3 className="mt-1 flex items-center gap-2 text-xl font-black text-white"><span>{block.emoji}</span><span>{block.title}</span></h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-[#322c47] bg-[#211d30] px-2.5 py-1 text-xs font-bold text-[#a39eb5] hover:text-white">✕</button>
        </div>
        <div className={`mt-3 rounded-xl border px-3 py-2 text-xs font-semibold ${statusColor}`}>{statusText}</div>
        <div className="mt-3 rounded-xl border border-[#28233a] bg-[#13111c] p-3">
          {block.title.includes('Limpieza') ? (
            <ul className="list-none space-y-1.5 text-xs text-[#e2e8f0]">
              {MARVIN_TASKS[block.colIdx]?.map((t, idx) => {
                const isBest = block.startMin >= 960 && idx < 2;
                return (
                  <li
                    key={t}
                    className={isBest ? 'flex items-center justify-between rounded-lg border border-amber-400/45 bg-amber-950/35 px-2.5 py-1.5 font-bold text-amber-100' : 'px-1 text-[#cbd5e1]'}
                  >
                    <span>{t}</span>
                    {isBest && <span className="ml-2 shrink-0 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">★ Recomendada</span>}
                  </li>
                );
              })}
            </ul>
          ) : block.title.includes('Estudio Express') ? (() => { const sEnd = Math.min(block.endMin, block.startMin + 25); return (<ul className="list-none space-y-1.5 text-xs text-[#e2e8f0]"><li>📖 <strong className="text-fuchsia-300">{fmtAmPm(block.startMin)} – {fmtAmPm(sEnd)}:</strong> Tema reubicado: {block.rawCellTitle || "Tema 1"} (25 min · Teoría + Niveles 1–5)</li><li>💧 <strong className="text-sky-300">{fmtAmPm(sEnd)} – {fmtAmPm(block.endMin)}:</strong> Pausa corta e hidratación ({block.endMin - sEnd} min)</li></ul>); })() : block.title.includes('Recuperación Activa') ? (
            (() => {
              const parseAmPm = (str: string): number => {
                const m = str.match(/(\d+):(\d+)\s*(AM|PM)/i);
                if (!m) return 652;
                let h = Number(m[1]) % 12;
                if (m[3].toUpperCase() === 'PM') h += 12;
                return h * 60 + Number(m[2]);
              };
              const wokeM = parseAmPm(block.title);
              const nowM = now.getHours() * 60 + now.getMinutes();
              const t1 = wokeM + 25;
              const origT2 = Math.min(block.endMin, t1 + 25);
              const s1Start = nowM > origT2 ? Math.min(block.endMin - 25, nowM) : t1;
              const s1End = Math.min(block.endMin, s1Start + 25);
              return (
                <p className="text-xs leading-relaxed text-[#e2e8f0]">{nowM >= 780 ? "⏭️ Bloque de mañana cerrado a la 1:00 PM. Tu estudio quedó reubicado a las 4:30 PM." : "🌅 Desayuno ligero + hidratación"}</p>
              );
            })()
          ) : (
            <p className="whitespace-pre-line text-xs leading-relaxed text-[#e2e8f0]">{getBlockDescription(block)}</p>)}

        {block.title.includes('Ratas') && RAT_WEEKLY_PLAN[block.colIdx] && (
          <div className="mt-2.5 space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-pink-400/30 bg-pink-950/20 px-3 py-2">
                <div className="text-[10px] font-bold uppercase text-pink-300">♀ Hembra (~340 kcal/sem)</div>
                <div className="text-sm font-black text-white">~16–18 g <span className="text-[11px] font-normal text-[#cbd5e1]">/ toma</span></div>
              </div>
              <div className="rounded-xl border border-sky-400/30 bg-sky-950/20 px-3 py-2">
                <div className="text-[10px] font-bold uppercase text-sky-300">♂ Macho (~460 kcal/sem)</div>
                <div className="text-sm font-black text-white">~20–22 g <span className="text-[11px] font-normal text-[#cbd5e1]">/ toma</span></div>
              </div>
            </div>

            <div className="rounded-xl border border-[#2f2942] bg-[#13121a] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  {block.startMin < 720 ? '🌅 Arma el Plato AM (Elige 1 de cada)' : `🌙 Arma la Cena · Sugerido: ${RAT_WEEKLY_PLAN[block.colIdx].proteinTag}`}
                </span>
                <span className="text-[10.5px] text-[#a1a1aa]">Si das ~3 g Mazuri, resta ~5 g de Base</span>
              </div>

              <div className="space-y-1.5 text-[11.5px] text-[#e2e8f0]">
                <div className="rounded-lg border border-[#262335] bg-[#181624] px-2.5 py-1.5">
                  <strong className="text-sky-300">1. Base en CRUDO (elige 1):</strong> 4–5g arroz · 4–5g fideo · 4–5g avena · 16–18g papa/camote
                </div>
                <div className="rounded-lg border border-[#262335] bg-[#181624] px-2.5 py-1.5">
                  <strong className="text-emerald-300">2. Verdura en CRUDO (~5–6g):</strong> Zanahoria · Zapallo · Vainita · Brócoli · Pepino
                </div>
                {block.startMin < 720 ? (
                  <div className="rounded-lg border border-[#262335] bg-[#181624] px-2.5 py-1.5">
                    <strong className="text-amber-300">3. Extra AM:</strong> ~3g Mazuri <em>(solo si hay; si no, resta 2g de arroz/avena cruda)</em>
                  </div>
                ) : (
                  <div className="rounded-lg border border-[#262335] bg-[#181624] px-2.5 py-1.5">
                    <strong className="text-fuchsia-300">3. Proteína en CRUDO (elige 1):</strong> 5g pollo · 5g pescado · 2–3g menestra seca · 5–6g huevo
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#cbd5e1]">
              <span className="rounded-lg border border-[#262335] bg-[#161421] px-2.5 py-1">🚫 Sin sal, aceite, ajo ni cebolla</span>
              <span className="rounded-lg border border-[#262335] bg-[#161421] px-2.5 py-1">🔒 1 jaula a la vez + lavar manos</span>
              <span className="rounded-lg border border-[#262335] bg-[#161421] px-2.5 py-1">
                {block.startMin < 720 ? '💧 Tocar bolita bebederos' : `🎁 ${RAT_WEEKLY_PLAN[block.colIdx].reward} (solo si hay) · 🗑️ Sobras 10 PM`}
              </span>
            </div>
          </div>
        )}
        </div>

        {lateMins > 0 && (
          <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
            <p className="text-[11px] font-bold text-rose-200">¿Por qué te retrasaste o qué pasó en este bloque?</p>
            <div className="mt-1.5 flex gap-2">
              <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ej: me quedé dormido, visita, corte de luz..." className="flex-1 rounded-lg border border-[#3a2f4d] bg-[#14111d] px-2.5 py-1.5 text-xs text-white placeholder-[#7a7391] focus:border-[#f472b6] focus:outline-none" />
              <button type="button" onClick={handleSaveDelay} className="rounded-lg bg-[#db2777] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ec4899]">Guardar</button>
            </div>
            {savedNotice && <p className="mt-1.5 text-[11px] font-semibold text-emerald-300">✅ Motivo guardado en Notas.</p>}
          </div>
        )}
        <div className="mt-4 flex justify-end gap-2">
          {block.isStudy && (<button type="button" onClick={() => { onClose(); onEnterStudy(block.colIdx, block.startMin, block.timeLabel, block.dayName, block.rawCellTitle); }} className="rounded-xl bg-[#a855f7] px-4 py-2 text-xs font-bold text-white hover:bg-[#9333ea]">🚀 Entrar al Tema</button>)}
        </div>
      </div>
    </div>
  );
};







































