import { BASIC_LESSONS } from '../utils/scheduleData';

interface BasicLessonModalProps {
  cellTitle: string;
}

export function BasicLessonModal({ cellTitle }: BasicLessonModalProps) {
  const lesson = BASIC_LESSONS[cellTitle];

  if (!lesson) {
    return (
      <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
        <p className="text-[#d8b4fe]">
          Repasa los apuntes de tu clase de la mañana durante 45 minutos sin distracciones.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#2e2447] bg-[#14121e] p-4 text-sm">
      <h3 className="mb-2 text-base font-extrabold text-[#f0abfc]">{lesson.title}</h3>
      <p className="mb-3 text-[#e2dff0]">{lesson.intro}</p>
      <div className="mb-3 space-y-1.5 rounded-xl border border-[#352754] bg-[#1a152b] px-3.5 py-3">
        {lesson.examples.map((ex) => (
          <div key={ex} className="text-[#f5d0fe]">
            • {ex}
          </div>
        ))}
      </div>
      <p className="text-xs font-medium text-[#86efac]">
        <strong className="font-extrabold">💡 Regla clave:</strong> {lesson.rule}
      </p>
    </div>
  );
}
