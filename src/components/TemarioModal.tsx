import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  getCourseTopics,
  getTemarioProgressSummary,
  TEMARIO_DATA,
} from '../utils/scheduleData';
import type { TopicStudyState } from '../utils/types';

interface TemarioModalProps {
  checkedMap: Record<string, number>;
  topicStudyState: TopicStudyState;
  onToggleTopic: (key: string) => void;
  onOpenTopic: (step: number) => void;
}

export function TemarioModal({
  checkedMap,
  topicStudyState,
  onToggleTopic,
  onOpenTopic,
}: TemarioModalProps) {
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const summary = useMemo(() => getTemarioProgressSummary(checkedMap), [checkedMap]);
  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const matches: {
      stageLabel: string;
      courseName: string;
      emoji: string;
      heading?: string;
      step: number;
      title: string;
    }[] = [];

    for (const course of TEMARIO_DATA) {
      for (const section of course.sections) {
        for (const item of section.items) {
          const hay = `${item.step} ${item.title} ${course.name} ${section.heading ?? ''}`.toLowerCase();
          if (hay.includes(normalizedQuery)) {
            matches.push({
              stageLabel: course.stageLabel,
              courseName: course.name,
              emoji: course.emoji,
              heading: section.heading,
              step: item.step,
              title: item.title,
            });
          }
        }
      }
    }
    return matches;
  }, [normalizedQuery]);

  if (selectedStageId) {
    const course = TEMARIO_DATA.find((c) => c.id === selectedStageId);
    if (course) {
      const items = getCourseTopics(course);
      const done = items.filter((item) => Boolean(checkedMap[`step_${item.step}`])).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;

      return (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedStageId(null)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-3.5 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
            >
              ← Temario (13 Etapas)
            </button>
            <span className="font-mono-tabular text-xs font-bold text-[#c4b5fd]">
              {course.range}
            </span>
          </div>

          <div className="mb-3 rounded-xl border border-[#2e2447] bg-[#14121e] p-3">
            <div className="flex items-center justify-between gap-2 text-sm font-extrabold text-[#f0abfc] tabular-nums-ui">
              <span>
                {course.emoji} {course.stageLabel}: {course.name}
              </span>
              <span>
                {done} / {items.length} ({pct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#352754] bg-[#1f1a33]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#d946ef] to-[#f0abfc] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {course.sections.map((section, secIdx) => (
              <div
                key={section.heading ?? `${course.id}-${secIdx}`}
                className="rounded-xl border border-[#2e2447] bg-[#14121e] px-3.5 py-2.5"
              >
                {section.heading && (
                  <h4 className="mb-1.5 border-b border-[#2e2447] pb-1.5 text-xs font-extrabold tracking-wide text-[#e879f9]">
                    {section.heading}
                  </h4>
                )}
                <div className="divide-y divide-[#241c38]">
                  {section.items.map((item) => {
                    const key = `step_${item.step}`;
                    const isChecked = Boolean(checkedMap[key]);
                    const tp = topicStudyState[key];
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-2.5 py-2 text-sm"
                      >
                        <input
                          type="checkbox" disabled
                          checked={isChecked}
                          onChange={() => onToggleTopic(key)}
                          aria-label={`Marcar paso ${item.step}: ${item.title}`}
                          className="h-4 w-4 shrink-0 accent-[#e879f9]"
                        />
                        <button
                          type="button"
                          onClick={() => onOpenTopic(item.step)}
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2 py-1 text-left transition hover:bg-[#23193b]"
                        >
                          <div className="flex min-w-0 items-baseline gap-2">
                            <span className="font-mono-tabular w-9 shrink-0 text-xs font-bold text-[#c4b5fd]">
                              #{item.step}
                            </span>
                            <span
                              className={`leading-snug ${
                                isChecked ? 'text-[#a19bb5] line-through opacity-75' : 'text-[#f4f3f8]'
                              }`}
                            >
                              {item.title}
                            </span>
                          </div>
                          <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[#e879f9]">
                            {tp?.lastStars ? `${'★'.repeat(tp.lastStars)} · ` : ''}Abrir →
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
  }

  return (
    <div>
      {/* Overall Progress */}
      <div className="mb-3 rounded-xl border border-[#3f2b63] bg-[#14121e] p-3">
        <div className="flex items-center justify-between gap-2 text-sm font-extrabold text-[#f0abfc] tabular-nums-ui">
          <span>
            Avance total: {summary.done} / {summary.total} pasos
          </span>
          <span className="font-mono-tabular text-[#e879f9]">{summary.pct}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#352754] bg-[#1f1a33]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#d946ef] to-[#f0abfc] transition-all"
            style={{ width: `${summary.pct}%` }}
          />
        </div>
      </div>

      {/* Quick Search Across All 350 Steps */}
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#a19bb5]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar entre los 350 temas (ej. Tabla del 9, MRU, 150, Factorización)..."
          aria-label="Buscar entre los 350 temas"
          className="w-full rounded-xl border border-[#3b285c] bg-[#120f1d] py-2 pr-9 pl-9 text-xs text-[#f4f3f8] placeholder-[#a19bb5] focus:border-[#e879f9] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpiar búsqueda"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#a19bb5] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {normalizedQuery ? (
        <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-3">
          <p className="mb-2 text-xs font-bold text-[#c4b5fd] tabular-nums-ui">
            {searchResults.length} resultado(s) para &ldquo;{query.trim()}&rdquo;
          </p>
          {searchResults.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#a19bb5]">
              No se encontró ningún tema con ese texto o número.
            </p>
          ) : (
            <div className="divide-y divide-[#241c38]">
              {searchResults.map((item) => {
                const key = `step_${item.step}`;
                const isChecked = Boolean(checkedMap[key]);
                const tp = topicStudyState[key];
                return (
                  <div key={key} className="flex items-center gap-2.5 py-2 text-sm">
                    <input
                      type="checkbox" disabled
                      checked={isChecked}
                      onChange={() => onToggleTopic(key)}
                      aria-label={`Marcar paso ${item.step}: ${item.title}`}
                      className="h-4 w-4 shrink-0 accent-[#e879f9]"
                    />
                    <button
                      type="button"
                      onClick={() => onOpenTopic(item.step)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2 py-1 text-left transition hover:bg-[#23193b]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono-tabular w-9 shrink-0 text-xs font-bold text-[#c4b5fd]">
                            #{item.step}
                          </span>
                          <span
                            className={`leading-snug ${
                              isChecked ? 'text-[#a19bb5] line-through opacity-75' : 'text-[#f4f3f8]'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#a19bb5]">
                          {item.emoji} {item.stageLabel} · {item.courseName}
                          {item.heading ? ` · ${item.heading}` : ''}
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[#e879f9]">
                        {tp?.lastStars ? `${'★'.repeat(tp.lastStars)} · ` : ''}Estudiar →
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {TEMARIO_DATA.map((course) => {
            const items = getCourseTopics(course);
            const done = items.filter((item) => Boolean(checkedMap[`step_${item.step}`])).length;
            const pct = items.length ? Math.round((done / items.length) * 100) : 0;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedStageId(course.id)}
                className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-3.5 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#c4b5fd]">
                  <span>{course.stageLabel}</span>
                  <span className="font-mono-tabular">{course.range}</span>
                </div>
                <div className="mt-0.5 font-extrabold text-[#f5d0fe]">
                  {course.emoji} {course.name}
                </div>
                <div className="mt-0.5 text-xs text-[#a19bb5] tabular-nums-ui">
                  {done} / {items.length} pasos ({pct}%)
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#352754] bg-[#1f1a33]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#d946ef] to-[#f0abfc] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

