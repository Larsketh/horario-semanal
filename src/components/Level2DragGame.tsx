import React, { useState, useMemo, useRef, useEffect } from 'react';
import { buildTopicQuiz } from '../utils/topicEngine';
import { getAnimalForAvgSeconds } from './SpeedAnimalReport';

export const Level2DragGame: React.FC<{
  step: number; topicTitle: string; onBackToLevels: () => void; onNextLevel: () => void;
  onUnlockNext?: () => void;
}> = ({ step, topicTitle, onBackToLevels, onNextLevel, onUnlockNext }) => {
  const factor = useMemo(() => {
    const m = topicTitle.match(/Tabla del (\d+)/i);
    return m ? Number(m[1]) : null;
  }, [topicTitle]);

  const items = useMemo(() => {
    if (factor !== null) return Array.from({ length: 20 }, (_, i) => ({ id: i + 1, prompt: `${factor} × ${i + 1} =`, answer: String(factor * (i + 1)) }));
    return buildTopicQuiz(step, 20).map((q, i) => ({ id: i + 1, prompt: q.q.replace(/\s*=\s*\?$/, ' ='), answer: String(q.ans).trim() }));
  }, [step, factor]);

  const shuffle = (arr: { key: string; text: string }[]) => [...arr].sort(() => Math.random() - 0.5);
  const [slots, setSlots] = useState<({ key: string; text: string } | null)[]>(() => Array(20).fill(null));
  const [poolL, setPoolL] = useState<{ key: string; text: string }[]>([]);
  const [poolR, setPoolR] = useState<{ key: string; text: string }[]>([]);
  const [sel, setSel] = useState<{ key: string; text: string; side: 'L' | 'R' } | null>(null);
  const [checked, setChecked] = useState(false);
  const [sec, setSec] = useState(0);
  const startRef = useRef(Date.now());

  const initGame = () => {
    setSlots(Array(20).fill(null));
    setPoolL(shuffle(items.slice(0, 10).map((it) => ({ key: `L-${it.id}`, text: it.answer }))));
    setPoolR(shuffle(items.slice(10, 20).map((it) => ({ key: `R-${it.id}`, text: it.answer }))));
    setSel(null); setChecked(false); setSec(0); startRef.current = Date.now();
  };

  useEffect(() => { initGame(); }, [items]);
  useEffect(() => {
    if (checked) return;
    const t = window.setInterval(() => setSec(Number(((Date.now() - startRef.current) / 1000).toFixed(1))), 200);
    return () => window.clearInterval(t);
  }, [checked]);

  const place = (idx: number, chip: { key: string; text: string; side: 'L' | 'R' }) => {
    if (checked || (idx < 10) !== (chip.side === 'L')) return;
    const prev = slots[idx];
    const next = [...slots]; next[idx] = { key: chip.key, text: chip.text }; setSlots(next);
    const upd = (p: { key: string; text: string }[]) => (prev ? [...p.filter((c) => c.key !== chip.key), prev] : p.filter((c) => c.key !== chip.key));
    if (idx < 10) setPoolL(upd); else setPoolR(upd);
    setSel(null);
  };

  const remove = (idx: number) => {
    if (checked || !slots[idx]) return;
    const chip = slots[idx]!;
    const next = [...slots]; next[idx] = null; setSlots(next);
    if (idx < 10) setPoolL((p) => [...p, chip]); else setPoolR((p) => [...p, chip]);
  };

  const results = items.map((it, i) => ({ ...it, isRight: (slots[i]?.text ?? '').trim().toLowerCase() === it.answer.toLowerCase() }));
  const hits = results.filter((r) => r.isRight).length;
  const qualified = hits >= Math.ceil(items.length * 0.7);
  useEffect(() => { if (checked && qualified && onUnlockNext) onUnlockNext(); }, [checked, qualified]);
  const avgSec = Number((Math.max(0.5, sec) / items.length).toFixed(2));
  const animal = getAnimalForAvgSeconds(avgSec);

  const renderHalf = (off: number, side: 'L' | 'R', pool: { key: string; text: string }[]) => (
    <div className="grid grid-cols-[1fr_auto] gap-2 rounded-xl border border-[#2d2547] bg-[#131020] p-2.5">
      <div className="space-y-1.5">
        {results.slice(off, off + 10).map((row, lIdx) => {
          const idx = off + lIdx;
          const hl = sel && sel.side === side && !checked;
          return (
            <div key={row.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#27203d] bg-[#19152b] px-2.5 py-1">
              <span className="font-mono text-xs font-black text-white">{row.prompt}</span>
              <div className="flex items-center gap-1.5">
                <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); try { place(idx, JSON.parse(e.dataTransfer.getData('text/plain'))); } catch {} }} onClick={() => (sel ? place(idx, sel) : remove(idx))} className={`flex h-7 min-w-[60px] cursor-pointer items-center justify-center rounded-md border px-2 font-mono text-xs font-black ${checked ? (row.isRight ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200' : 'border-rose-500 bg-rose-950/70 text-rose-200') : slots[idx] ? 'border-sky-400 bg-sky-600 text-white' : hl ? 'border-dashed border-amber-400 bg-amber-500/15 text-amber-200' : 'border-dashed border-[#463a70] bg-[#100d1c] text-[#6d658a]'}`}>
                  {slots[idx]?.text || (hl ? 'Soltar' : '—')}
                </div>
                {checked && <span className="min-w-[36px] text-[11px] font-extrabold">{row.isRight ? '✅' : `❌${row.answer}`}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-col justify-center gap-1.5">
        {pool.map((c) => (
          <button key={c.key} type="button" draggable={!checked} onDragStart={(e) => e.dataTransfer.setData('text/plain', JSON.stringify({ ...c, side }))} onClick={() => setSel(sel?.key === c.key ? null : { ...c, side })} className={`h-7 min-w-[54px] cursor-grab rounded-md px-2 font-mono text-xs font-black text-white ${sel?.key === c.key ? 'ring-2 ring-amber-400 bg-amber-500 text-[#140f24]' : 'bg-sky-500 hover:bg-sky-400'}`}>
            {c.text}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-3 text-xs text-[#f4f1ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d2547] pb-2">
        <button type="button" onClick={onBackToLevels} className="rounded-lg border border-[#382e59] bg-[#1b1630] px-3 py-1 text-[11px] font-bold text-[#d8b4fe]">← Volver a Niveles</button>
        <span className="text-xs font-black uppercase text-purple-300">⚡ Nivel 2 · Arrastra la Respuesta (1 al 20)</span>
        <span className="rounded-lg border border-amber-400/35 bg-amber-950/30 px-2.5 py-1 font-mono font-black text-amber-300">⏱️ {sec}s</span>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{renderHalf(0, 'L', poolL)}{renderHalf(10, 'R', poolR)}</div>
      {!checked ? (
        <div className="flex justify-end gap-2">
          <button type="button" onClick={initGame} className="rounded-xl border border-sky-400/40 bg-sky-950/40 px-4 py-2 font-bold text-sky-200">🔄 Mezclar</button>
          <button type="button" onClick={() => setChecked(true)} className="rounded-xl bg-gradient-to-r from-lime-500 to-emerald-500 px-6 py-2 text-sm font-black text-[#0b1710]">✅ Comprobar</button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3e3163] bg-[#18132b] p-3.5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{qualified ? animal.emoji : '⚠️'}</span>
            <div>
              <p className="text-[10px] font-black uppercase text-amber-300">Resultado Nivel 2</p>
              <h4 className="text-sm font-black text-white">⭐ {hits}/{items.length} · ❌ Errores: {items.length - hits} · {qualified ? `⚡ ${avgSec}s/resp (${animal.name})` : 'Sin rango (<70% aciertos)'}</h4>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={initGame} className="rounded-xl border border-amber-400/40 bg-amber-950/40 px-3 py-2 font-bold text-amber-200">🔁 Reintentar</button>
            <button type="button" onClick={onNextLevel} className="rounded-xl bg-gradient-to-r from-[#9333ea] to-[#ec4899] px-4 py-2 font-black text-white">🔥 Nivel 3 →</button>
          </div>
        </div>
      )}
    </div>
  );
};

