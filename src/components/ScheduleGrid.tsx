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
  onSelectStudyBlock: (
    colIdx: number,
    startMin: number,
    timeLabel: string,
    dayName: string,
    title: string,
  ) => void;
}

function getTagSurfaceClass(tag: CellTag): string {
  switch (tag) {
    case 'study':
      return 'bg-[#7c3aed]/20';
    case 'free':
      return 'bg-[#272730]/45';
    case 'exercise':
      return 'bg-[#d946ef]/14';
    case 'clean':
      return 'bg-[#4c1d95]/22';
    case 'sleep':
      return 'bg-[#2e1065]/55';
    default:
      return '';
  }
}

export function ScheduleGrid({
  activeJsDay,
  activeColIndex,
  activeRowStart,
  isCurrentWeek = true,
  dayDates,
  resolvedSlots,
  onSelectStudyBlock,
}: ScheduleGridProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#2c263d] bg-[#14141c] shadow-[0_16px_36px_rgba(0,0,0,0.65)]">
      <table id="scheduleTable" className="w-full min-w-[1080px] border-collapse text-[13px] tabular-nums-ui">
        <thead>
          <tr>
            <th className="sticky left-0 top-0 z-30 w-[132px] border-b-2 border-r border-[#3b285c] bg-[#13111c] px-3 py-3 text-center text-xs font-extrabold uppercase tracking-wider text-[#e879f9]">
              Hora
            </th>
            {DAY_COLUMNS.map((day, idx) => {
              const isToday = isCurrentWeek && day.jsDay === activeJsDay;
              const dateLabel = dayDates?.[idx]?.shortDate;
              return (
                <th
                  key={day.jsDay}
                  data-day={day.jsDay}
                  className={`sticky top-0 z-20 border-b-2 border-r border-[#2c263d] px-2.5 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider transition-colors ${
                    isToday
                      ? 'border-b-[#f0abfc] bg-gradient-to-b from-[#581c87] to-[#3b0764] text-white'
                      : 'border-b-[#3b285c] bg-gradient-to-b from-[#171226] to-[#111018] text-[#e879f9]'
                  }`}
                >
                  <div>{day.name}</div>
                  {dateLabel && (
                    <div
                      className={`font-mono-tabular mt-0.5 text-[10.5px] font-bold normal-case tracking-normal ${
                        isToday ? 'text-[#f5d0fe]' : 'text-[#a19bb5]'
                      }`}
                    >
                      {dateLabel}
                    </div>
                  )}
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
              <tr
                key={row.startMin}
                data-start={row.startMin}
                data-end={row.endMin}
              >
                <td
                  className={`sticky left-0 z-10 whitespace-nowrap border-b border-r px-3 py-2.5 text-center font-bold transition-colors ${
                    isActiveRow
                      ? 'border-b-[#2c263d] border-r-2 border-r-[#e879f9] bg-[#3b0764] text-white'
                      : 'border-[#2c263d] bg-[#13121a] text-[#d8b4fe]'
                  }`}
                >
                  {row.label}
                </td>

                {row.cells.map((cell, colIdx) => {
                  const dayName = DAY_COLUMNS[colIdx].name;
                  const isActiveCol = isCurrentWeek && colIdx === activeColIndex;
                  const isNowCell = isActiveRow && isActiveCol;
                  const tagSurface = getTagSurfaceClass(cell.tag);
                  const zebraBg = !tagSurface && isEven ? 'bg-[#1a1824]' : '';

                  const tdHighlight = isNowCell
                    ? 'bg-gradient-to-br from-[#a21caf]/50 to-[#6d28d9]/55 ring-2 ring-inset ring-[#f0abfc] text-white'
                    : isActiveCol
                      ? 'bg-[#a855f7]/[0.09]'
                      : '';

                  if (cell.tag === 'study') {
                    const slot = resolvedSlots[makeSlotKey(colIdx, row.startMin)];
                    let kicker = '';
                    let mainTitle = `${cell.emoji} ${cell.title}`;
                    let subTitle = cell.subtitle ?? '';
                    let ariaTitle = cell.title;

                    if (slot) { if (dayDates?.[colIdx]?.isoDate === '2026-12-14') { kicker = '🎒 Hoy · Preparación'; mainTitle = row.startMin === 480 ? 'Bienvenida e Introducción' : row.startMin === 545 ? 'Conoce tu Ruta' : 'Todo listo para mañana'; subTitle = 'Prepara tu cuaderno; mañana martes 15 arrancamos'; ariaTitle = mainTitle; } else if (slot.mode === 'practice' && slot.practiceSteps.length > 0) {
                        const nums = slot.practiceSteps.map((s) => `#${s.step}`).join(' + ');
                        kicker = `🔁 Sesión 3 · Sin ver${slot.isCompleted ? ' · ✔' : ''}`;
                        mainTitle = `Refuerzo ${nums}`;
                        subTitle = slot.practiceSteps.map((s) => s.title).join(' · ');
                        ariaTitle = `Sesión 3 · Sin ver ${nums}: ${subTitle}`;
                      } else if (slot.primaryStep) {
                        const ps = slot.primaryStep;
                        kicker = `${ps.emoji} #${ps.step} · ${slot.mode === 'manual' ? 'Fijado' : (row.startMin === 480 ? '1 · Teoría y Lógica' : row.startMin === 545 ? '2 · Memoria Sin Ver (Ctrl)' : '3 · Minijuegos y Reto')}${slot.isCompleted ? ' · ✔' : ''}`;
                        mainTitle = ps.title;
                        subTitle = ps.stageName;
                        ariaTitle = `Paso ${ps.step}: ${ps.title}`;
                      } else if (dayDates?.[colIdx]?.isoDate === '2026-12-14') {
                        if (row.startMin === 480) {
                          kicker = '🎒 Hoy · Preparación';
                          mainTitle = 'Bienvenida e Introducción';
                          subTitle = 'Prepara tu cuaderno; mañana martes arrancamos';
                          ariaTitle = 'Bienvenida e Introducción para mañana martes';
                        } else if (row.startMin === 545) {
                          kicker = '🧭 Hoy · Guía rápida';
                          mainTitle = 'Conoce tu Ruta';
                          subTitle = 'Explora cómo funciona cada nivel antes de empezar';
                          ariaTitle = 'Conoce tu Ruta de Estudio';
                        } else {
                          kicker = '✨ Hoy · Listo para empezar';
                          mainTitle = 'Alista tu espacio';
                          subTitle = 'Todo listo para comenzar mañana martes 15';
                          ariaTitle = 'Todo listo para comenzar mañana martes';
                        }
                      } else if (slot.completedTrack === 'humanities') {
                        kicker = '🏆 Letras (#280–#350)';
                        mainTitle = 'Letras completado';
                        subTitle = 'Repaso general (Etapas 9–13)';
                        ariaTitle = 'Letras completado · Repaso general';
                      } else {
                        kicker = '🏆 Ciencias (#1–#279)';
                        mainTitle = 'Ciencias completado';
                        subTitle = 'Repaso final UNI (Etapas 1–8)';
                        ariaTitle = 'Ciencias completado · Repaso final';
                      }
                    }

                    return (
                      <td
                        key={`${row.startMin}-${colIdx}`}
                        className={`border-b border-r border-[#2c263d] p-0 text-center align-middle ${tagSurface} ${tdHighlight}`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onSelectStudyBlock(colIdx, row.startMin, row.label, dayName, cell.title)
                          }
                          title={ariaTitle}
                          aria-label={`${dayName} ${row.label} · ${ariaTitle}`}
                          className="flex h-full w-full flex-col items-center justify-center border border-transparent px-2.5 py-2 text-center transition hover:border-[#e879f9] hover:bg-[#9333ea]/35"
                        >
                          {isNowCell && (
                            <span className="mb-1 inline-block rounded bg-[#e879f9] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#140a24]">
                              AHORA
                            </span>
                          )}
                          {kicker && (
                            <span className="font-mono-tabular mb-0.5 block text-[10.5px] font-bold text-[#e879f9]">
                              {kicker}
                            </span>
                          )}
                          <span className="line-clamp-2 font-bold leading-snug text-[#f4f3f8]">
                            {mainTitle}
                          </span>
                          {subTitle && (
                            <span className="mt-0.5 line-clamp-1 block text-[11px] text-[#c4b5fd]">
                              {subTitle}
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={`${row.startMin}-${colIdx}`}
                      className={`border-b border-r border-[#2c263d] px-3 py-2.5 text-center align-middle ${tagSurface || zebraBg} ${tdHighlight}`}
                    >
                      {isNowCell && (
                        <span className="mb-1 inline-block rounded bg-[#e879f9] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#140a24]">
                          AHORA
                        </span>
                      )}
                      {cell.isContinuation ? (
                        <span className="text-xs text-[#a19bb5]">{cell.title}</span>
                      ) : (
                        <>
                          <div className="font-bold text-[#f4f3f8]">
                            {cell.emoji} {cell.title}
                          </div>
                          {cell.subtitle && (
                            <span className="mt-0.5 block text-[11.5px] text-[#a19bb5]">
                              {cell.subtitle}
                            </span>
                          )}
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}





