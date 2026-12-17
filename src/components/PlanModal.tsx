import { useState } from 'react';
import { getDaysUntilUniExam, PLAN_MONTHS } from '../utils/scheduleData';

interface PlanModalProps {
  checkedMap: Record<string, number>;
  onToggleGoal: (key: string) => void;
}

export function PlanModal({ checkedMap, onToggleGoal }: PlanModalProps) {
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number | null>(null);

  const countDone = (monthIdx: number, items: string[]) =>
    items.filter((_, j) => Boolean(checkedMap[`${monthIdx}|${j}`])).length;

  if (selectedMonthIdx !== null) {
    const plan = PLAN_MONTHS[selectedMonthIdx];
    return (
      <div>
        <button
          type="button"
          onClick={() => setSelectedMonthIdx(null)}
          className="mb-3 inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] px-3.5 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
        >
          ← Plan
        </button>
        <p className="text-base font-extrabold text-[#f0abfc]">{plan.month}</p>
        <p className="mt-0.5 text-sm font-semibold text-[#e2dff0]">{plan.phase}</p>
        <p className="mb-3 text-xs text-[#a19bb5]">Ritmo sugerido: {plan.hours}</p>
        <div className="divide-y divide-[#2e2447] rounded-xl border border-[#2e2447] bg-[#14121e] px-3.5 py-2">
          {plan.items.map((item, j) => {
            const key = `${selectedMonthIdx}|${j}`;
            const isChecked = Boolean(checkedMap[key]);
            return (
              <label
                key={key}
                className={`flex cursor-pointer items-center gap-3 py-2 text-sm transition ${
                  isChecked ? 'text-[#a19bb5] line-through opacity-60' : 'text-[#f4f3f8]'
                }`}
              >
                <input
                  type="checkbox" disabled
                  checked={isChecked}
                  onChange={() => onToggleGoal(key)}
                  className="h-4 w-4 shrink-0 accent-[#e879f9]"
                />
                <span>{item}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  const daysRemaining = getDaysUntilUniExam();
  let totalGoals = 0;
  let totalDone = 0;
  PLAN_MONTHS.forEach((p, idx) => {
    totalGoals += p.items.length;
    totalDone += countDone(idx, p.items);
  });

  return (
    <div>
      <div className="mb-3 rounded-xl border border-[#2e2447] bg-[#14121e] p-3.5">
        <p className="text-sm font-extrabold text-[#f0abfc] tabular-nums-ui">
          ⏳ Faltan unos {daysRemaining} días para mediados de agosto de 2027
        </p>
        <p className="mt-1 text-xs text-[#a19bb5]">
          Fecha estimada: la UNI rindió el examen del segundo ciclo el 10, 12 y 14 de agosto de
          2026. Confírmala en admision.uni.edu.pe cuando publiquen el cronograma de 2027.
        </p>
        <p className="mt-2 text-xs font-bold text-[#f5d0fe] tabular-nums-ui">
          Avance del plan: {totalDone} / {totalGoals} metas
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {PLAN_MONTHS.map((plan, idx) => {
          const done = countDone(idx, plan.items);
          const pct = Math.round((done / plan.items.length) * 100);
          return (
            <button
              key={plan.month}
              type="button"
              onClick={() => setSelectedMonthIdx(idx)}
              className="rounded-xl border border-[#a855f7] bg-[#7c3aed]/20 p-3.5 text-left transition hover:border-[#f0abfc] hover:bg-[#a855f7]/35"
            >
              <div className="font-extrabold text-[#f5d0fe]">
                {idx + 1}. {plan.month}
              </div>
              <div className="mt-0.5 text-xs text-[#c4b5fd]">{plan.phase}</div>
              <div className="mt-1 text-xs text-[#a19bb5] tabular-nums-ui">
                {done} / {plan.items.length} metas · {plan.hours}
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
    </div>
  );
}

