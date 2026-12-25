import { useMemo } from 'react';
import { TEMARIO_DATA } from '../utils/scheduleData';
import type { TopicStudyState } from '../utils/types';

interface Props {
  topicStudyState: TopicStudyState;
}

export function CourseDiagnostics({ topicStudyState }: Props) {
  const courses = useMemo(() => {
    let rawMap: Record<string, boolean> = {};
    try {
      rawMap = JSON.parse(localStorage.getItem('temario_v1') || '{}');
    } catch {}

    return TEMARIO_DATA.map((course) => {
      const items = course.sections.flatMap((s) => s.items);
      const total = items.length;
      const doneItems = items.filter(
        (it) => Boolean(rawMap[`step_${it.step}`]) || Boolean(topicStudyState[`step_${it.step}`]?.passedAt),
      );
      const done = doneItems.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const nextItem = items.find(
        (it) => !rawMap[`step_${it.step}`] && !topicStudyState[`step_${it.step}`]?.passedAt,
      );
      return {
        id: course.id,
        name: course.name,
        emoji: course.emoji,
        total,
        done,
        pct,
        items,
        rawMap,
        nextItem,
      };
    });
  }, [topicStudyState]);

  const priorityCourse = useMemo(() => {
    const started = courses.filter((c) => c.done > 0 && c.pct < 100).sort((a, b) => a.pct - b.pct);
    if (started.length > 0) return started[0];
    const pending = courses.filter((c) => c.pct < 100).sort((a, b) => a.pct - b.pct);
    return pending[0] ?? courses[0];
  }, [courses]);

  const strongestCourse = useMemo(() => {
    return [...courses].sort((a, b) => b.pct - a.pct || b.done - a.done)[0];
  }, [courses]);

  // Calcular puntos para Radar SVG (máximo 8 ejes principales para legibilidad)
  const radarCourses = courses.slice(0, 8);
  const cx = 110;
  const cy = 110;
  const maxR = 76;

  const polygonPoints = radarCourses
    .map((c, idx) => {
      const angle = (Math.PI * 2 * idx) / radarCourses.length - Math.PI / 2;
      const r = Math.max(8, (c.pct / 100) * maxR);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="mb-5 space-y-4 rounded-2xl border border-[#3a285c] bg-[#130f20] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-[#f5d0fe]">📊 Diagnóstico Visual por Curso</h3>
          <p className="text-xs text-[#9e98b3]">Mapa de calor y radar de dominio en tus 422 temas</p>
        </div>
        {strongestCourse && strongestCourse.done > 0 && (
          <span className="rounded-full border border-emerald-500/35 bg-emerald-950/50 px-3 py-1 text-[11px] font-bold text-emerald-300">
            💪 Más fuerte: {strongestCourse.emoji} {strongestCourse.name} ({strongestCourse.pct}%)
          </span>
        )}
      </div>

      {/* Recomendación automática de prioridad */}
      {priorityCourse && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-950/30 p-3 text-xs text-amber-100">
          <div className="font-extrabold text-amber-300">
            🎯 Prioridad recomendada hoy: {priorityCourse.emoji} {priorityCourse.name} ({priorityCourse.pct}% · {priorityCourse.done}/{priorityCourse.total})
          </div>
          {priorityCourse.nextItem && (
            <div className="mt-1 text-[11px] text-amber-200/90">
              Siguiente paso sugerido: <span className="font-bold">Tema {priorityCourse.nextItem.step} · {priorityCourse.nextItem.title}</span>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Radar SVG */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#2d2147] bg-[#0e0b18] p-3 md:col-span-5">
          <span className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#c4b5fd]">Radar de Dominio</span>
          <svg viewBox="0 0 220 220" className="h-48 w-48 overflow-visible">
            {[0.25, 0.5, 0.75, 1].map((lvl) => (
              <circle
                key={lvl}
                cx={cx}
                cy={cy}
                r={maxR * lvl}
                fill="none"
                stroke="#2c2145"
                strokeWidth="1"
                strokeDasharray={lvl < 1 ? '2 2' : undefined}
              />
            ))}
            {radarCourses.map((c, idx) => {
              const angle = (Math.PI * 2 * idx) / radarCourses.length - Math.PI / 2;
              const x2 = cx + maxR * Math.cos(angle);
              const y2 = cy + maxR * Math.sin(angle);
              const lx = cx + (maxR + 18) * Math.cos(angle);
              const ly = cy + (maxR + 18) * Math.sin(angle);
              return (
                <g key={c.id}>
                  <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#2c2145" strokeWidth="1" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-[#d8b4fe] text-[9px] font-bold"
                  >
                    {c.emoji} {c.pct}%
                  </text>
                </g>
              );
            })}
            <polygon
              points={polygonPoints}
              fill="rgba(232, 121, 249, 0.28)"
              stroke="#e879f9"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Mapa de Calor por Curso */}
        <div className="space-y-2.5 rounded-xl border border-[#2d2147] bg-[#0e0b18] p-3 md:col-span-7">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#c4b5fd]">
            Mapa de Calor por Curso
          </span>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {courses.map((c) => {
              const barColor =
                c.pct >= 80
                  ? 'bg-emerald-400'
                  : c.pct >= 40
                    ? 'bg-fuchsia-400'
                    : c.pct > 0
                      ? 'bg-amber-400'
                      : 'bg-[#2a2140]';
              return (
                <div key={c.id} className="rounded-lg border border-[#241b38] bg-[#151024] p-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#f3e8ff]">
                      {c.emoji} {c.name}
                    </span>
                    <span className="font-mono text-[11px] font-extrabold text-[#e879f9]">
                      {c.done}/{c.total} ({c.pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#241b38]">
                    <div className={`h-full transition-all ${barColor}`} style={{ width: `${c.pct}%` }} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-0.5">
                    {c.items.slice(0, 45).map((it) => {
                      const ok = Boolean(c.rawMap[`step_${it.step}`]) || Boolean(topicStudyState[`step_${it.step}`]?.passedAt);
                      return (
                        <span
                          key={it.step}
                          title={`Tema ${it.step}: ${it.title} (${ok ? 'Aprobado' : 'Pendiente'})`}
                          className={`h-2 w-2 rounded-[2px] ${ok ? 'bg-emerald-400' : 'bg-[#281f3d]'}`}
                        />
                      );
                    })}
                    {c.items.length > 45 && (
                      <span className="ml-1 text-[9px] text-[#8d85a6]">+{c.items.length - 45}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
