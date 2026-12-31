import { BlockInfoModal, type SelectedBlockData } from './BlockInfoModal';
import { lsSet } from '../utils/storage';
import { useEffect, useState } from 'react';
import { DAY_COLUMNS, SCHEDULE_ROWS } from '../utils/scheduleData';
import { makeSlotKey } from '../utils/temarioSchedule';
import { getAdaptedCellOverride, getWeeklySleepSummary, type ActiveDayAdaptation } from '../utils/dayAdapter';
import type { CellTag, ResolvedScheduleSlot } from '../utils/types';

interface ScheduleGridProps {
  activeJsDay: number;
  activeColIndex: number;
  activeRowStart: number | null;
  isCurrentWeek?: boolean;
  dayDates?: { colIdx: number; shortDate: string; isoDate: string }[];
  resolvedSlots: Record<string, ResolvedScheduleSlot>;
  dayAdaptation?: ActiveDayAdaptation | null;
  onSelectStudyBlock: (colIdx: number, startMin: number, timeLabel: string, dayName: string, title: string) => void;
}

function getTagSurfaceClass(tag: CellTag): string {
  switch (tag) {
    case 'study': return 'bg-[#7c3aed]/20';
    case 'free': return 'bg-[#272730]/45';
    case 'exercise': return 'bg-[#d946ef]/14';
    case 'clean': return 'bg-[#4c1d95]/22';
    case 'sleep': return 'bg-[#2e1065]/55';
    default: return '';
  }
}

export function ScheduleGrid({ activeJsDay, activeColIndex, activeRowStart, isCurrentWeek = true, dayDates, resolvedSlots, dayAdaptation = null, onSelectStudyBlock }: ScheduleGridProps) {
  const [mobileCol, setMobileCol] = useState<number>(() => { const saved = Number(localStorage.getItem('horario_last_mobile_day_v1')); return Number.isFinite(saved) && saved >= 0 && saved <= 6 ? saved : (isCurrentWeek && activeColIndex >= 0 ? activeColIndex : 0); });
  useEffect(() => { lsSet('horario_last_mobile_day_v1', mobileCol); }, [mobileCol]);

  const fmtSlotMin = (m: number) => { const h24 = Math.floor(m / 60) % 24; const mm = String(m % 60).padStart(2, '0'); return `${h24 % 12 === 0 ? 12 : h24 % 12}:${mm} ${h24 >= 12 ? 'PM' : 'AM'}`; };
  const getStudyInfo = (colIdx: number, startMin: number, cell: { emoji: string; title: string; subtitle?: string }) => {
    const isoDate = dayDates?.[colIdx]?.isoDate ?? '';
    if (isoDate && isoDate < '2026-12-31' && cell.title !== 'Despertar 7:00') {
      return {
        kicker: '⏭️ Previo al inicio',
        mainTitle: 'Inicio del plan: Jueves 31 Dic',
        subTitle: 'Arranque oficial hoy',
        ariaTitle: 'Inicio del plan: Jueves 31 Dic',
      };
    }
    const slot = resolvedSlots[makeSlotKey(colIdx, startMin)];
    let kicker = '', mainTitle = `${cell.emoji} ${cell.title}`, subTitle = cell.subtitle ?? '', ariaTitle = cell.title;
    if (slot) { const nowD = new Date(); const jsD = nowD.getDay(); const tCol = jsD === 0 ? 6 : jsD - 1; const nMin = nowD.getHours() * 60 + nowD.getMinutes(); const isPastUncompleted = isCurrentWeek && !slot.isCompleted && colIdx === tCol && nMin > startMin + 45; const isCarriedHere = isCurrentWeek && !slot.isCompleted && colIdx === tCol && startMin === 990 && nMin >= 650;
      if (slot.mode === 'practice' && slot.practiceSteps.length > 0) {
        const nums = slot.practiceSteps.map((s) => `Tema ${s.step}`).join(' + ');
        kicker = `🔁 3 · Minijuegos y Reto${slot.isCompleted ? ' · ✔' : ''}`; mainTitle = `Refuerzo ${nums}`; subTitle = slot.practiceSteps.map((s) => s.title).join(' · '); ariaTitle = mainTitle;
      } else if (slot.primaryStep) {
        const ps = slot.primaryStep;
        kicker = `${ps.emoji} Tema ${ps.step} · ${(startMin === 540 || startMin === 990 ? '1 · Teoría y Lógica' : startMin === 605 ? '2 · Memoria Sin Ver (Ctrl)' : '3 · Minijuegos y Reto')}${slot.isCompleted ? ' · ✔' : ''}`;
        const dayTag = slot.timeLabel?.includes('·') ? (slot.timeLabel.split('·')[1]?.trim() ?? '') : ''; mainTitle = ps.title; subTitle = dayTag ? `${ps.stageName} · ${dayTag}` : ps.stageName; if (isPastUncompleted) { kicker = '⏭️ Pasó sin entrar · Reubicado'; } else if (isCarriedHere) { kicker = '↪ Reubicado · ' + kicker; } ariaTitle = `Paso ${ps.step}: ${ps.title}`;
      } else if (slot.completedTrack === 'humanities') {
        kicker = '🏆 Letras'; mainTitle = 'Letras completado'; subTitle = 'Repaso general'; ariaTitle = mainTitle;
      } else {
        kicker = '🏆 Ciencias'; mainTitle = 'Ciencias completado'; subTitle = 'Repaso final UNI'; ariaTitle = mainTitle;
      }
    }
    return { kicker, mainTitle, subTitle, ariaTitle };
  };
  const activeMobileDay = DAY_COLUMNS[mobileCol] ?? DAY_COLUMNS[0];

  const [selectedBlock, setSelectedBlock] = useState<SelectedBlockData | null>(null);

  const openBlockCard = (colIdx: number, rowIdx: number, dayName: string) => {
    let mIdx = rowIdx;
    while (mIdx > 0 && SCHEDULE_ROWS[mIdx].cells[colIdx]?.isContinuation) mIdx--;
    let eIdx = mIdx;
    while (eIdx + 1 < SCHEDULE_ROWS.length && SCHEDULE_ROWS[eIdx + 1].cells[colIdx]?.isContinuation) eIdx++;
    const baseRow = SCHEDULE_ROWS[mIdx];
    const baseCell = baseRow.cells[colIdx];
    if (!baseCell) return;
    const isStudy = baseCell.tag === 'study';
    const studyMeta = isStudy ? getStudyInfo(colIdx, baseRow.startMin, baseCell) : null;
    const adaptedModal = isCurrentWeek && colIdx === activeColIndex
      ? getAdaptedCellOverride(dayAdaptation, baseRow.startMin, SCHEDULE_ROWS[eIdx].endMin, baseCell.tag)
      : null;
    const fullLabel = mIdx === eIdx ? baseRow.label : baseRow.label + " → " + SCHEDULE_ROWS[eIdx].label;
    setSelectedBlock({
      colIdx, dayName, startMin: baseRow.startMin, endMin: SCHEDULE_ROWS[eIdx].endMin,
      timeLabel: fullLabel,
      emoji: adaptedModal ? adaptedModal.emoji : (baseCell.emoji || '📌'),
      title: adaptedModal ? adaptedModal.title : (studyMeta ? studyMeta.mainTitle : baseCell.title),
      subtitle: adaptedModal ? adaptedModal.subtitle : (studyMeta ? (studyMeta.subTitle || studyMeta.kicker) : baseCell.subtitle),
      isStudy: adaptedModal ? ((isStudy || adaptedModal.title.includes('Recuperación Activa')) && adaptedModal.emoji !== '😴') : isStudy,
      rawCellTitle: baseCell.title,
    });
  };

  return (
    <>
      <div className="md:hidden">
        <div className="mb-3 grid grid-cols-7 gap-1 rounded-2xl border border-[#2c263d] bg-[#141220] p-1.5">
          {DAY_COLUMNS.map((day, idx) => {
            const selected = idx === mobileCol;
            const isToday = isCurrentWeek && day.jsDay === activeJsDay;
            const shortDate = dayDates?.[idx]?.shortDate ?? '';
            return (
              <button key={day.jsDay} type="button" onClick={() => setMobileCol(idx)} className={`flex flex-col items-center rounded-xl py-2 text-center transition ${selected ? 'bg-gradient-to-b from-[#9333ea] to-[#6d28d9] text-white shadow' : isToday ? 'border border-[#e879f9]/50 bg-[#24163d] text-[#f0abfc]' : 'text-[#a19bb5] hover:bg-[#1e1a2e]'}`}>
                <span className="text-[11px] font-black uppercase">{day.name.slice(0, 3)}</span>
                
              </button>
            );
          })}
        </div>
        <div className="space-y-2 rounded-2xl border border-[#2c263d] bg-[#14141c] p-3">
          <div className="flex items-center justify-between border-b border-[#262436] pb-2 text-xs font-extrabold text-[#e879f9]">
            <span>📅 {activeMobileDay.name} {dayDates?.[mobileCol]?.shortDate ? `· ${dayDates[mobileCol].shortDate}` : ''}</span>
            {isCurrentWeek && activeMobileDay.jsDay === activeJsDay && <span className="rounded bg-[#e879f9] px-1.5 py-0.5 text-[10px] font-black text-[#140a24]">HOY</span>}
          </div>
          {SCHEDULE_ROWS.map((row) => {
            const cell = row.cells[mobileCol];
            if (!cell || cell.isContinuation) return null;
            const isNowCell = isCurrentWeek && row.startMin === activeRowStart && mobileCol === activeColIndex;
            const tagSurface = getTagSurfaceClass(cell.tag);
            if (cell.tag === 'study') {
              const info = getStudyInfo(mobileCol, row.startMin, cell);
              return (
                <button key={row.startMin} type="button" onClick={() => openBlockCard(mobileCol, SCHEDULE_ROWS.indexOf(row), activeMobileDay.name)} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition active:scale-[0.99] ${isNowCell ? 'border-[#f0abfc] bg-gradient-to-r from-[#a21caf]/40 to-[#6d28d9]/45' : 'border-[#3b285c] bg-[#1d1730] hover:border-[#e879f9]'}`}>
                  <div className="shrink-0 font-mono text-[11px] font-bold text-[#c4b5fd]">{row.label.split(' - ')[0]}</div>
                  <div className="min-w-0 flex-1">
                    {info.kicker && <div className="text-[11px] font-bold text-[#e879f9]">{info.kicker}</div>}
                    <div className="mt-0.5 font-extrabold text-white">{info.mainTitle}</div>
                    {info.subTitle && <div className="mt-0.5 text-xs text-[#c4b5fd]">{info.subTitle}</div>}
                  </div>
                </button>
              );
            }
            const adaptedMobile = isCurrentWeek && mobileCol === activeColIndex ? getAdaptedCellOverride(dayAdaptation, row.startMin, row.endMin, cell.tag) : null;
            if (adaptedMobile) {
              return (
                <div key={row.startMin} onClick={() => openBlockCard(mobileCol, SCHEDULE_ROWS.indexOf(row), activeMobileDay.name)} className="cursor-pointer flex items-center gap-3 rounded-xl border border-amber-400/50 bg-amber-950/35 px-3 py-2 text-xs">
                  <span className="shrink-0 font-mono text-[11px] font-bold text-amber-300">{row.label.split(' - ')[0]}</span>
                  <div className="min-w-0 flex-1 text-amber-200">
                    <span className="font-bold">{adaptedMobile.emoji} {adaptedMobile.title}</span>
                    {adaptedMobile.subtitle && <span className="ml-1.5 text-[11px] text-amber-300/80">· {adaptedMobile.subtitle}</span>}
                  </div>
                </div>
              );
            }
            return (
              <div key={row.startMin} onClick={() => openBlockCard(mobileCol, SCHEDULE_ROWS.indexOf(row), activeMobileDay.name)} className={`cursor-pointer flex items-center gap-3 rounded-xl border border-[#242232] px-3 py-2 text-xs ${tagSurface || 'bg-[#191822]'}`}>
                <span className="shrink-0 font-mono text-[11px] font-bold text-[#a19bb5]">{row.label.split(' - ')[0]}</span>
                <div className="min-w-0 flex-1 text-[#d4d4d8]">
                  <span className="font-semibold">{cell.isContinuation ? cell.title : `${cell.emoji} ${cell.title}`}</span>
                  {!cell.isContinuation && cell.subtitle && <span className="ml-1.5 text-[11px] text-[#a19bb5]">· {cell.subtitle}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-[#2c263d] bg-[#14141c] shadow-[0_16px_36px_rgba(0,0,0,0.65)] md:block">
        <table id="scheduleTable" className="w-full min-w-[1080px] border-collapse text-[13px] tabular-nums-ui">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-30 w-[132px] border-b-2 border-r border-[#3b285c] bg-[#13111c] px-3 py-3 text-center text-xs font-extrabold uppercase tracking-wider text-[#e879f9]">Hora</th>
              {DAY_COLUMNS.map((day, idx) => {
                const isToday = isCurrentWeek && day.jsDay === activeJsDay;
                const dateLabel = dayDates?.[idx]?.shortDate;
                return (
                  <th key={day.jsDay} data-day={day.jsDay} className={`sticky top-0 z-20 border-b-2 border-r border-[#2c263d] px-3 py-3.5 text-center text-xs font-extrabold uppercase tracking-wider transition-colors ${isToday ? 'border-b-[#f0abfc] bg-gradient-to-b from-[#581c87] to-[#3b0764] text-white' : 'border-b-[#3b285c] bg-gradient-to-b from-[#171226] to-[#111018] text-[#e879f9]'}`}>
                    <div>{day.name}</div>
                    
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {SCHEDULE_ROWS.map((row, rowIdx) => {
              const isActiveRow = isCurrentWeek && row.startMin === activeRowStart;
              const isEven = rowIdx % 2 === 1;
              return (
                <tr key={row.startMin} data-start={row.startMin} data-end={row.endMin}>
                  <td className={`sticky left-0 z-10 whitespace-nowrap border-b border-r px-3 py-2.5 text-center font-bold transition-colors ${isActiveRow ? 'border-b-[#2c263d] border-r-2 border-r-[#e879f9] bg-[#3b0764] text-white' : 'border-[#2c263d] bg-[#13121a] text-[#d8b4fe]'}`}>{row.startMin >= 22 * 60 + 30 ? getWeeklySleepSummary().recommendedBedLabel : row.label}</td>
                  {row.cells.map((cell, colIdx) => {
                    if (cell.isContinuation) return null; let spanCount = 1; while (rowIdx + spanCount < SCHEDULE_ROWS.length && SCHEDULE_ROWS[rowIdx + spanCount].cells[colIdx]?.isContinuation) spanCount++; const dayName = DAY_COLUMNS[colIdx].name;
                    const isActiveCol = isCurrentWeek && colIdx === activeColIndex;
                    const isNowCell = isActiveRow && isActiveCol;
                    const tagSurface = getTagSurfaceClass(cell.tag);
                    const zebraBg = !tagSurface && isEven ? 'bg-[#1a1824]' : '';
                    const tdHighlight = isNowCell ? 'bg-gradient-to-br from-[#a21caf]/50 to-[#6d28d9]/55 ring-2 ring-inset ring-[#f0abfc] text-white' : isActiveCol ? 'bg-[#a855f7]/[0.09]' : '';
                    if (cell.tag === 'study') {
                      const info = getStudyInfo(colIdx, row.startMin, cell);
                      const adaptedStudy = isActiveCol ? getAdaptedCellOverride(dayAdaptation, row.startMin, SCHEDULE_ROWS[rowIdx + spanCount - 1].endMin, 'study') : null;
                      if (adaptedStudy) {
                        info.kicker = `${adaptedStudy.emoji} ${adaptedStudy.title}`;
                        info.subTitle = adaptedStudy.subtitle || info.mainTitle;
                        if (dayAdaptation?.scenario === 'all_nighter' && row.startMin < (dayAdaptation.resumeAtMin ?? 540)) {
                          info.mainTitle = adaptedStudy.title;
                          info.kicker = `${adaptedStudy.emoji} Recuperación Activa`;
                        }
                      }
                      return (
                        <td key={`${row.startMin}-${colIdx}`} rowSpan={spanCount} className={`border-b border-r border-[#2c263d] p-0 text-center align-middle ${tagSurface} ${tdHighlight}`}>
                          <button type="button" onClick={() => openBlockCard(colIdx, rowIdx, dayName)} title={info.ariaTitle} aria-label={`${dayName} ${row.label} · ${info.ariaTitle}`} className="flex h-full w-full flex-col items-center justify-center border border-transparent px-2.5 py-2 text-center transition hover:border-[#e879f9] hover:bg-[#9333ea]/35">
                            {info.kicker && <span className="font-mono-tabular mb-0.5 block text-[10.5px] font-bold text-[#e879f9]">{info.kicker}</span>}
                            <span className="line-clamp-2 font-bold leading-snug text-[#f4f3f8]">{info.mainTitle}</span>
                            {info.subTitle && <span className="mt-0.5 line-clamp-1 block text-xs text-[#c4b5fd]">{info.subTitle}</span>}
                          </button>
                        </td>
                      );
                    }
                    const adaptedCell = isActiveCol ? getAdaptedCellOverride(dayAdaptation, row.startMin, SCHEDULE_ROWS[rowIdx + spanCount - 1].endMin, cell.tag) : null; const morningTopic = adaptedCell?.title.includes('Recuperación Activa') ? resolvedSlots[makeSlotKey(colIdx, 540)]?.primaryStep : null; const missedMorningTopic: string | null = null;
                    if (adaptedCell && adaptedCell.title.includes('Recuperación Activa')) {
                      const m = adaptedCell.title.match(/(\d+):(\d+)\s*(AM|PM)/i);
                      let wokeM = 652;
                      if (m) { let h = Number(m[1]) % 12; if (m[3].toUpperCase() === 'PM') h += 12; wokeM = h * 60 + Number(m[2]); }
                      const nowD = new Date();
                      const liveNow = nowD.getHours() * 60 + nowD.getMinutes();
                      const endCell = SCHEDULE_ROWS[rowIdx + spanCount - 1].endMin;
                      if (liveNow >= endCell) {
                        return (
                          <td key={`${row.startMin}-${colIdx}`} rowSpan={spanCount} onClick={() => openBlockCard(colIdx, rowIdx, dayName)} className="cursor-pointer border-b border-r border-[#2c263d] bg-[#161520] px-2.5 py-2 text-center align-middle opacity-75 hover:opacity-100">
                            <div className="font-bold text-amber-200/80">🌅 Recuperación ({fmtSlotMin(wokeM)})</div>
                            <div className="mt-1 rounded border border-rose-500/35 bg-rose-950/25 px-2 py-0.5 text-[10.5px] font-semibold text-rose-200">
                              ⏭️ Cerrado a la 1:00 PM · Reubicado a las 4:30 PM
                            </div>
                          </td>
                        );
                      }
                      const t1 = Math.min(endCell, wokeM + 25);
                      const origT2 = Math.min(endCell, t1 + 25);
                      const missedStudy1 = liveNow > origT2;
                      let s1Start = t1;
                      if (missedStudy1) {
                        const pinKey = `pin_s1_${nowD.toISOString().slice(0, 10)}`;
                        const savedPin = Number(localStorage.getItem(pinKey) || 0);
                        if (savedPin > 0) {
                          s1Start = savedPin;
                        } else {
                          s1Start = Math.min(endCell - 25, liveNow);
                          try { localStorage.setItem(pinKey, String(s1Start)); } catch {}
                        }
                      }
                      const s1End = Math.min(endCell, s1Start + 25);
                      const pEnd = Math.min(endCell, s1End + 15);
                      const s2End = Math.min(endCell, pEnd + 25);
                      return (
                        <td key={`${row.startMin}-${colIdx}`} rowSpan={spanCount} className={`border-b border-r border-[#2c263d] bg-[#14131d] p-1 align-top ${tdHighlight}`}>
                          <div className="flex flex-col gap-1 text-center text-[11px]">
                            <div onClick={() => openBlockCard(colIdx, rowIdx, dayName)} className={`cursor-pointer rounded-md border px-2 py-1 ${liveNow > t1 ? 'border-[#2c263d] bg-[#181622] opacity-55' : 'border-amber-400/50 bg-amber-950/40 ring-1 ring-amber-300/60'}`}>
                              <div className="font-mono-tabular text-[10px] font-bold text-amber-300">{fmtSlotMin(wokeM)} – {fmtSlotMin(t1)}</div>
                              <div className="font-bold text-amber-100">{endCell - wokeM < 15 ? `💧 Agua rápida (${Math.max(1, endCell - wokeM)} min) → Almuerzo` : '🌅 Desayuno ligero + Agua'}</div>
                            </div>
                            {missedStudy1 && (
                              <div className="rounded-md border border-rose-500/35 bg-rose-950/25 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                                ⏭️ {fmtSlotMin(t1)}–{fmtSlotMin(origT2)} sin entrar · Reajustado a ahora:
                              </div>
                            )}
                            {endCell - s1Start >= 20 && (
                              <button type="button" onClick={() => onSelectStudyBlock(colIdx, 540, `${fmtSlotMin(s1Start)} – ${fmtSlotMin(s1End)}`, dayName, morningTopic?.title || 'Estudio 1')} className={`cursor-pointer rounded-md border px-2 py-1 text-center transition ${liveNow >= s1Start && liveNow <= s1End ? 'border-fuchsia-300 bg-[#3d1b63] ring-2 ring-fuchsia-400/70' : 'border-fuchsia-400/50 bg-[#2d1647] hover:bg-[#3b1d5e]'}`}>
                                <div className="font-mono-tabular text-[10px] font-bold text-fuchsia-300">{fmtSlotMin(s1Start)} – {fmtSlotMin(s1End)} {liveNow >= s1Start && liveNow <= s1End ? '· ● AHORA' : '· Estudio 1'}</div>
                                <div className="font-extrabold text-white">📖 {morningTopic ? `Tema ${morningTopic.step} · ${morningTopic.title}` : 'Teoría y Patrón (25m)'}</div>
                              </button>
                            )}
                            {pEnd - s1End >= 10 && (
                              <div onClick={() => openBlockCard(colIdx, rowIdx, dayName)} className={`cursor-pointer rounded-md border px-2 py-1 ${liveNow > pEnd ? 'border-[#2c263d] bg-[#181622] opacity-55' : 'border-sky-400/35 bg-sky-950/30'}`}>
                                <div className="font-mono-tabular text-[10px] font-bold text-sky-300">{fmtSlotMin(s1End)} – {fmtSlotMin(pEnd)}</div>
                                <div className="font-semibold text-sky-100">💧 Pausa corta ({pEnd - s1End} min)</div>
                              </div>
                            )}
                            {s2End - pEnd >= 20 && (
                              <button type="button" onClick={() => onSelectStudyBlock(colIdx, 605, `${fmtSlotMin(pEnd)} – ${fmtSlotMin(s2End)}`, dayName, 'Estudio 2 · Niveles 1–5')} className="cursor-pointer rounded-md border border-emerald-400/45 bg-emerald-950/35 px-2 py-1 text-center hover:border-emerald-300 hover:brightness-125">
                                <div className="font-mono-tabular text-[10px] font-bold text-emerald-300">{fmtSlotMin(pEnd)} – {fmtSlotMin(s2End)} · Estudio 2</div>
                                <div className="font-extrabold text-emerald-100">🎮 {resolvedSlots[makeSlotKey(colIdx, 605)]?.primaryStep ? `Tema ${resolvedSlots[makeSlotKey(colIdx, 605)]?.primaryStep?.step} · ${resolvedSlots[makeSlotKey(colIdx, 605)]?.primaryStep?.title}` : 'Estudio 2 (25 min)'}</div>
                              </button>
                            )}
                            {endCell - s2End >= 10 && (
                              <div onClick={() => openBlockCard(colIdx, rowIdx, dayName)} className="cursor-pointer rounded-md border border-[#2c263d] bg-[#1a1826] px-2 py-1">
                                <div className="font-mono-tabular text-[10px] font-bold text-[#a1a1aa]">{fmtSlotMin(s2End)} – {fmtSlotMin(endCell)}</div>
                                <div className="font-semibold text-[#d4d4d8]">🛋️ Descanso pre-almuerzo</div>
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    }
                    if (adaptedCell) {
                      return (
                        <td key={`${row.startMin}-${colIdx}`} rowSpan={spanCount} onClick={() => openBlockCard(colIdx, rowIdx, dayName)} className={`cursor-pointer hover:brightness-125 border-b border-r border-amber-400/50 bg-amber-950/35 px-3 py-2.5 text-center align-middle ${tdHighlight}`}>
                          <div className="font-bold text-amber-200">{adaptedCell.emoji} {adaptedCell.title}</div>
                          {adaptedCell.subtitle && <span className="mt-0.5 block text-[11px] text-amber-300/85">{adaptedCell.subtitle}</span>}
                        </td>
                      );
                    }
                    return (
                      <td key={`${row.startMin}-${colIdx}`} rowSpan={spanCount} onClick={() => openBlockCard(colIdx, rowIdx, dayName)} className={`cursor-pointer hover:brightness-125 border-b border-r border-[#2c263d] px-3 py-2.5 text-center align-middle ${tagSurface || zebraBg} ${tdHighlight}`}>
                        {cell.isContinuation ? <span className="text-xs text-[#a19bb5]">{cell.title}</span> : (<><div className="font-bold text-[#f4f3f8]">{cell.emoji} {cell.title}</div>{cell.subtitle && <span className="mt-0.5 block text-[11.5px] text-[#a19bb5]">{cell.subtitle}</span>}</>)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <BlockInfoModal block={selectedBlock} isCurrentWeek={isCurrentWeek} onClose={() => setSelectedBlock(null)} onEnterStudy={onSelectStudyBlock} />
    </>
  );
}
























































