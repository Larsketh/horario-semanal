import { lsSet } from '../utils/storage';
import { useEffect, useState } from 'react';
import { DAY_COLUMNS, SCHEDULE_ROWS } from '../utils/scheduleData';
import { makeSlotKey } from '../utils/temarioSchedule';
import type { CellTag, ResolvedScheduleSlot } from '../utils/types';

interface ScheduleGridProps {
  activeJsDay: number;
  activeColIndex: number;
  activeRowStart: number | null;
  isCurrentWeek?: boolean;
  dayDates?: { colIdx: number; shortDate: string; isoDate: string }[];
  resolvedSlots: Record<string, ResolvedScheduleSlot>;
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

export function ScheduleGrid({ activeJsDay, activeColIndex, activeRowStart, isCurrentWeek = true, dayDates, resolvedSlots, onSelectStudyBlock }: ScheduleGridProps) {
  const [mobileCol, setMobileCol] = useState<number>(() => { const saved = Number(localStorage.getItem('horario_last_mobile_day_v1')); return Number.isFinite(saved) && saved >= 0 && saved <= 6 ? saved : (isCurrentWeek && activeColIndex >= 0 ? activeColIndex : 0); });
  useEffect(() => { lsSet('horario_last_mobile_day_v1', mobileCol); }, [mobileCol]);

  const getStudyInfo = (colIdx: number, startMin: number, cell: { emoji: string; title: string; subtitle?: string }) => {
    const slot = resolvedSlots[makeSlotKey(colIdx, startMin)];
    let kicker = '', mainTitle = `${cell.emoji} ${cell.title}`, subTitle = cell.subtitle ?? '', ariaTitle = cell.title;
    if (slot) {
      if (slot.mode === 'practice' && slot.practiceSteps.length > 0) {
        const nums = slot.practiceSteps.map((s) => `Tema ${s.step}`).join(' + ');
        kicker = `🔁 3 · Minijuegos y Reto${slot.isCompleted ? ' · ✔' : ''}`; mainTitle = `Refuerzo ${nums}`; subTitle = slot.practiceSteps.map((s) => s.title).join(' · '); ariaTitle = mainTitle;
      } else if (slot.primaryStep) {
        const ps = slot.primaryStep;
        kicker = `${ps.emoji} Tema ${ps.step} · ${(startMin === 540 ? '1 · Teoría y Lógica' : startMin === 605 ? '2 · Memoria Sin Ver (Ctrl)' : '3 · Minijuegos y Reto')}${slot.isCompleted ? ' · ✔' : ''}`;
        mainTitle = ps.title; subTitle = ps.stageName; ariaTitle = `Paso ${ps.step}: ${ps.title}`;
      } else if (slot.completedTrack === 'humanities') {
        kicker = '🏆 Letras'; mainTitle = 'Letras completado'; subTitle = 'Repaso general'; ariaTitle = mainTitle;
      } else {
        kicker = '🏆 Ciencias'; mainTitle = 'Ciencias completado'; subTitle = 'Repaso final UNI'; ariaTitle = mainTitle;
      }
    }
    return { kicker, mainTitle, subTitle, ariaTitle };
  };
  const activeMobileDay = DAY_COLUMNS[mobileCol] ?? DAY_COLUMNS[0];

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
            if (!cell) return null;
            const isNowCell = isCurrentWeek && row.startMin === activeRowStart && mobileCol === activeColIndex;
            const tagSurface = getTagSurfaceClass(cell.tag);
            if (cell.tag === 'study') {
              const info = getStudyInfo(mobileCol, row.startMin, cell);
              return (
                <button key={row.startMin} type="button" onClick={() => onSelectStudyBlock(mobileCol, row.startMin, row.label, activeMobileDay.name, cell.title)} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition active:scale-[0.99] ${isNowCell ? 'border-[#f0abfc] bg-gradient-to-r from-[#a21caf]/40 to-[#6d28d9]/45' : 'border-[#3b285c] bg-[#1d1730] hover:border-[#e879f9]'}`}>
                  <div className="shrink-0 font-mono text-[11px] font-bold text-[#c4b5fd]">{row.label.split(' - ')[0]}</div>
                  <div className="min-w-0 flex-1">
                    {isNowCell && <span className="mr-1.5 rounded bg-[#e879f9] px-1.5 py-0.5 text-[10px] font-black text-[#140a24]">AHORA</span>}
                    {info.kicker && <div className="text-[11px] font-bold text-[#e879f9]">{info.kicker}</div>}
                    <div className="mt-0.5 font-extrabold text-white">{info.mainTitle}</div>
                    {info.subTitle && <div className="mt-0.5 text-xs text-[#c4b5fd]">{info.subTitle}</div>}
                  </div>
                </button>
              );
            }
            return (
              <div key={row.startMin} className={`flex items-center gap-3 rounded-xl border border-[#242232] px-3 py-2 text-xs ${tagSurface || 'bg-[#191822]'}`}>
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
                  <td className={`sticky left-0 z-10 whitespace-nowrap border-b border-r px-3 py-2.5 text-center font-bold transition-colors ${isActiveRow ? 'border-b-[#2c263d] border-r-2 border-r-[#e879f9] bg-[#3b0764] text-white' : 'border-[#2c263d] bg-[#13121a] text-[#d8b4fe]'}`}>{row.label}</td>
                  {row.cells.map((cell, colIdx) => {
                    const dayName = DAY_COLUMNS[colIdx].name;
                    const isActiveCol = isCurrentWeek && colIdx === activeColIndex;
                    const isNowCell = isActiveRow && isActiveCol;
                    const tagSurface = getTagSurfaceClass(cell.tag);
                    const zebraBg = !tagSurface && isEven ? 'bg-[#1a1824]' : '';
                    const tdHighlight = isNowCell ? 'bg-gradient-to-br from-[#a21caf]/50 to-[#6d28d9]/55 ring-2 ring-inset ring-[#f0abfc] text-white' : isActiveCol ? 'bg-[#a855f7]/[0.09]' : '';
                    if (cell.tag === 'study') {
                      const info = getStudyInfo(colIdx, row.startMin, cell);
                      return (
                        <td key={`${row.startMin}-${colIdx}`} className={`border-b border-r border-[#2c263d] p-0 text-center align-middle ${tagSurface} ${tdHighlight}`}>
                          <button type="button" onClick={() => onSelectStudyBlock(colIdx, row.startMin, row.label, dayName, cell.title)} title={info.ariaTitle} aria-label={`${dayName} ${row.label} · ${info.ariaTitle}`} className="flex h-full w-full flex-col items-center justify-center border border-transparent px-2.5 py-2 text-center transition hover:border-[#e879f9] hover:bg-[#9333ea]/35">
                            {isNowCell && <span className="mb-1 inline-block rounded bg-[#e879f9] px-1.5 py-0.5 text-xs font-black uppercase tracking-wide text-[#140a24]">AHORA</span>}
                            {info.kicker && <span className="font-mono-tabular mb-0.5 block text-[10.5px] font-bold text-[#e879f9]">{info.kicker}</span>}
                            <span className="line-clamp-2 font-bold leading-snug text-[#f4f3f8]">{info.mainTitle}</span>
                            {info.subTitle && <span className="mt-0.5 line-clamp-1 block text-xs text-[#c4b5fd]">{info.subTitle}</span>}
                          </button>
                        </td>
                      );
                    }
                    return (
                      <td key={`${row.startMin}-${colIdx}`} className={`border-b border-r border-[#2c263d] px-3 py-2.5 text-center align-middle ${tagSurface || zebraBg} ${tdHighlight}`}>
                        {isNowCell && <span className="mb-1 inline-block rounded bg-[#e879f9] px-1.5 py-0.5 text-xs font-black uppercase tracking-wide text-[#140a24]">AHORA</span>}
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
    </>
  );
}






