import React from 'react';

export interface TimedAttemptItem {
  q: string;
  userAns: string;
  correctAns: string;
  isRight: boolean;
  seconds: number;
}

const ANIMAL_RANKS = [
  { maxSec: 1.5, emoji: '🦅', name: 'Halcón Peregrino', desc: '< 1.5s · Reflejo supersónico' },
  { maxSec: 3.0, emoji: '🐆', name: 'Guepardo', desc: '1.5s – 2.9s · Velocidad relámpago' },
  { maxSec: 6.0, emoji: '🐎', name: 'Caballo', desc: '3.0s – 5.9s · Ritmo veloz' },
  { maxSec: 10.0, emoji: '🐇', name: 'Conejo', desc: '6.0s – 9.9s · Buen paso' },
  { maxSec: 15.0, emoji: '🐕', name: 'Perro', desc: '10.0s – 14.9s · Paso constante' },
  { maxSec: 9999, emoji: '🐢', name: 'Tortuga', desc: '≥ 15.0s · Responde más rápido' },
];

export function getAnimalForAvgSeconds(avgSec: number) {
  return ANIMAL_RANKS.find((a) => avgSec < a.maxSec) ?? ANIMAL_RANKS[ANIMAL_RANKS.length - 1];
}

export const SpeedAnimalReport: React.FC<{
  attempts: TimedAttemptItem[];
  onNextStage?: () => void;
  nextLabel?: string;
}> = ({ attempts, onNextStage, nextLabel }) => {
  if (!attempts || attempts.length === 0) return null;

  const totalSec = attempts.reduce((acc, a) => acc + a.seconds, 0);
  const avgSec = Number((totalSec / attempts.length).toFixed(2));
  const hits = attempts.filter((a) => a.isRight).length;
  const fails = attempts.length - hits;
  const qualified = hits >= Math.ceil(attempts.length * 0.7);
  const rank = getAnimalForAvgSeconds(avgSec);

  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-[#3e3163] bg-[#161226] p-4 text-left text-xs text-[#f4f1ea]">
      {/* Animal alcanzado estilo Clicker Test */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-gradient-to-r from-[#261c42] to-[#1a152e] p-3">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{qualified ? rank.emoji : '⚠️'}</span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-300">Nivel de Velocidad Alcanzado</p>
            <h4 className="text-base font-black text-white">{qualified ? `${rank.name} (${avgSec}s / resp.)` : 'Velocidad bloqueada (< 70% aciertos)'}</h4>
            <p className="text-[11px] text-[#cbd5e1]">{qualified ? rank.desc : 'Acierta al menos el 70% de las preguntas para ganar tu animal de velocidad.'}</p>
          </div>
        </div>
        <div className="flex gap-3 text-center">
          <div className="rounded-lg bg-emerald-950/60 px-2.5 py-1 border border-emerald-500/30">
            <span className="block text-[10px] text-emerald-300">Aciertos</span>
            <strong className="text-sm text-emerald-200">✅ {hits}</strong>
          </div>
          <div className="rounded-lg bg-rose-950/60 px-2.5 py-1 border border-rose-500/30">
            <span className="block text-[10px] text-rose-300">Errores</span>
            <strong className="text-sm text-rose-200">❌ {fails}</strong>
          </div>
        </div>
      </div>

      {/* Escala completa de todos los animales */}
      <div>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#a39eb5]">Escala de Velocidad (Estilo Clicker Test)</p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ANIMAL_RANKS.map((a) => {
            const isCurrent = a.name === rank.name;
            return (
              <div key={a.name} className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${isCurrent ? 'border-amber-400 bg-amber-500/20 text-white font-extrabold' : 'border-[#2b2342] bg-[#110e1c] text-[#9d95b8]'}`}>
                <span>{a.emoji} {a.name}</span>
                <span className="block text-[10px] opacity-80">{a.desc.split('·')[0]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detalle pregunta por pregunta: acierto/error + velocidad exacta */}
      <div>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#a39eb5]">Detalle de cada respuesta y su tiempo</p>
        <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {attempts.map((item, idx) => (
            <div key={idx} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${item.isRight ? 'border-emerald-500/25 bg-emerald-950/20' : 'border-rose-500/35 bg-rose-950/25'}`}>
              <div className="flex-1">
                <span className="font-bold text-white">{item.isRight ? '✅' : '❌'} #{idx + 1}: {item.q}</span>
                <span className="ml-2 text-[#cbd5e1]">
                  Tu resp: <strong>{item.userAns}</strong>
                  {!item.isRight && <span className="ml-1.5 text-emerald-300">(Correcta: {item.correctAns})</span>}
                </span>
              </div>
              <span className="rounded bg-black/35 px-2 py-0.5 font-mono font-bold text-amber-300">⚡ {item.seconds.toFixed(1)}s</span>
            </div>
          ))}
        </div>
      </div>

      {onNextStage && (
        <button type="button" onClick={onNextStage} className="w-full rounded-xl bg-gradient-to-r from-[#9333ea] to-[#ec4899] px-4 py-2.5 text-xs font-black text-white shadow-lg transition hover:brightness-110">
          {nextLabel || '⚡ Pasar a 3. Juegos · Velocidad →'}
        </button>
      )}
    </div>
  );
};

