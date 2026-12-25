import { useEffect, useMemo, useState } from 'react';
import { ALL_TOPIC_GUIDES, getTopicLesson } from '../utils/topicEngine';
import { getVisualDiagramForStep } from '../utils/visualScienceHelper';
import type { TemarioFlatStep } from '../utils/temarioSchedule';

interface RepsCount { guia: number; solo: number; mix: number; }
interface TopicTheoryCardProps {
  step: number;
  stepMeta?: TemarioFlatStep | null;
  mastered: boolean;
  reps?: RepsCount;
  onChangeReps?: (next: RepsCount) => void;
  readOnly?: boolean;
}

export function TopicTheoryCard({ step, stepMeta, mastered, reps: externalReps, onChangeReps, readOnly = false }: TopicTheoryCardProps) {
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [localReps, setLocalReps] = useState<RepsCount>(() => {
    if (externalReps) return externalReps;
    try { const raw = localStorage.getItem(`topic_reps_step_${step}`); return raw ? JSON.parse(raw) : { guia: 0, solo: 0, mix: 0 }; }
    catch { return { guia: 0, solo: 0, mix: 0 }; }
  });
  const reps = externalReps ?? localReps;
  useEffect(() => {
    if (externalReps) { setLocalReps(externalReps); return; }
    try { const raw = localStorage.getItem(`topic_reps_step_${step}`); setLocalReps(raw ? JSON.parse(raw) : { guia: 0, solo: 0, mix: 0 }); }
    catch { setLocalReps({ guia: 0, solo: 0, mix: 0 }); }
  }, [step, externalReps]);
  const updateReps = (updater: (prev: RepsCount) => RepsCount) => {
    if (readOnly) return;
    const next = updater(reps);
    setLocalReps(next);
    try { localStorage.setItem(`topic_reps_step_${step}`, JSON.stringify(next)); } catch {}
    onChangeReps?.(next);
  };
  const [orderNums, setOrderNums] = useState<number[]>(() => Array.from({ length: 20 }, (_, i) => i + 1));
  const [cardOrder, setCardOrder] = useState<number[]>([]);
  const [isShuffled, setIsShuffled] = useState(false);

  const lesson = getTopicLesson(step);
  const diagram = getVisualDiagramForStep(step);
  const guide = ALL_TOPIC_GUIDES[step];
  const padStep = String(step).padStart(2, '0');
  const m = stepMeta?.title.match(/Tabla del (\d+)/i);
  const f = m ? Number(m[1]) : null;
  const totalReps = reps.guia + reps.solo + reps.mix;
  const learned = mastered || totalReps >= 11;

  const studyCards = useMemo(() => {
    const cards: { id: string; badge: string; prompt: string; answer: string }[] = [
      { id: 'rule', badge: 'REGLA CLAVE', prompt: `¿Cuál es la regla fija de "${stepMeta?.title ?? `Tema #${step}`}"?`, answer: lesson.keyRule },
      { id: 'method', badge: 'MÉTODO / TRUCO', prompt: '¿Cómo lo resuelves rápido o lo piensas al revés?', answer: lesson.otherWay },
    ];
    lesson.examples.forEach((ex, i) => {
      const parts = ex.split('→');
      cards.push(parts.length > 1
        ? { id: `ex_${i}`, badge: `EJEMPLO 0${i + 1}`, prompt: parts[0].trim(), answer: parts.slice(1).join('→').trim() }
        : { id: `ex_${i}`, badge: `EJEMPLO 0${i + 1}`, prompt: `Aplicación 0${i + 1} del tema`, answer: ex });
    });
    (guide?.qs ?? []).forEach((qItem, i) => {
      cards.push({ id: `q_${i}`, badge: `PREGUNTA CLAVE 0${i + 1}`, prompt: qItem.q, answer: `${qItem.a} (${qItem.h})` });
    });
    return cards;
  }, [step, stepMeta?.title, lesson, guide]);

  useEffect(() => {
    setOrderNums(Array.from({ length: 20 }, (_, i) => i + 1));
    setCardOrder(studyCards.map((_, i) => i));
    setIsShuffled(false);
    setRevealed({});
  }, [step]);

  const shuffleIdx = (len: number) => {
    const arr = Array.from({ length: len }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };
  const toggleShuffle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOrderNums(shuffleIdx(20).map((n) => n + 1)); setCardOrder(shuffleIdx(studyCards.length)); setIsShuffled(true);
    setRevealed({});
  };
  const toggleHideMode = (e?: React.MouseEvent) => { e?.stopPropagation(); setHideAnswers((prev) => !prev); setRevealed({}); };

  useEffect(() => {
    let ctrlSolo = false;
    const onDown = (e: KeyboardEvent) => { ctrlSolo = e.key === 'Control' && !e.repeat; };
    const onUp = (e: KeyboardEvent) => { if (e.key === 'Control' && ctrlSolo) { ctrlSolo = false; setHideAnswers((p) => !p); setRevealed({}); } };
    window.addEventListener('keydown', onDown); window.addEventListener('keyup', onUp);
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); };
  }, []);

  const revealKey = (key: string) => (e: React.MouseEvent) => { e.stopPropagation(); if (hideAnswers) setRevealed((p) => ({ ...p, [key]: !p[key] })); };
  const orderedCards = cardOrder.length === studyCards.length ? cardOrder.map((i) => studyCards[i]) : studyCards;
  const renderTableRow = (factor: number, n: number) => {
    const key = `t_${n}`, isHidden = hideAnswers && !revealed[key];
    return (
      <div onClick={revealKey(key)} className={`flex items-center justify-between rounded-lg border px-3 py-1.5 transition-all duration-300 ${hideAnswers ? 'cursor-pointer border-[#3b285c] hover:border-[#e879f9]' : 'border-[#242232]'} bg-[#13121a]`}>
        <span className="text-[#c4b5fd]">{factor} × {n}</span>
        <span className="flex items-center gap-1.5"><span className="text-[#52525b]">=</span><strong className={`inline-block min-w-[2.5rem] rounded px-1.5 py-0.5 text-right transition-all duration-300 ${isHidden ? 'select-none bg-[#272238] text-transparent blur-[5px]' : 'text-[#86efac] blur-0'}`}>{factor * n}</strong></span>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl select-none bg-[#121118] p-5 text-[#e4e4e7] md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262436] pb-3">
        <div>
          <span className="rounded-full border border-[#4c1d95] bg-[#1c1530] px-2.5 py-0.5 text-[11px] font-bold text-[#c4b5fd]">{stepMeta?.stageName ?? 'Fase 1'}</span>
          <h2 className="mt-1 text-2xl font-black text-white"><span className="mr-2 font-mono text-[#a855f7]">{padStep}.</span>{stepMeta?.title ?? `Tema #${step}`}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {learned && <span className="rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-1 text-xs font-extrabold text-emerald-300">✔ Aprendido</span>}
          <button type="button" onClick={toggleShuffle} className={`rounded-lg px-3 py-1 text-xs font-bold transition ${isShuffled ? 'bg-fuchsia-600 text-white hover:bg-fuchsia-500' : 'border border-[#4c1d95] bg-[#241b3a] text-[#f0abfc] hover:bg-[#7c3aed] hover:text-white'}`}>{isShuffled ? '🔢 Orden normal' : '🔀 Mezclar orden'}</button>
          <button type="button" onClick={toggleHideMode} className={`rounded-lg px-3 py-1 text-xs font-bold transition ${hideAnswers ? 'bg-emerald-600 text-white hover:bg-emerald-500' : 'border border-[#4c1d95] bg-[#241b3a] text-[#f0abfc] hover:bg-[#7c3aed] hover:text-white'}`}>{hideAnswers ? '👁️ Mostrar todo' : '🙈 Tapar respuestas (Ctrl)'}</button>
        </div>
      </div>
      {hideAnswers && <div className="mt-3 rounded-lg border border-[#3b285c] bg-[#1d1730] px-3.5 py-2 text-xs text-[#e9d5ff]">🎯 <strong>Modo Memoria Activo:</strong> Di la respuesta en voz alta sin ver y toca cada tarjeta borrosa para verificar.</div>}
      <div className="mt-4 space-y-3.5">
        <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5">
          <div className="text-[11px] font-extrabold uppercase text-[#38bdf8]">🛠️ 1. Qué hacer paso a paso</div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#d4d4d8]">{lesson.summary}</p>
          <div className="mt-2 grid gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[#242232] bg-[#13121a] p-2.5"><span className="font-mono font-bold text-[#38bdf8]">PASO 1 →</span> Detecta datos e incógnita.</div>
            <div className="rounded-lg border border-[#242232] bg-[#13121a] p-2.5"><span className="font-mono font-bold text-[#a855f7]">PASO 2 →</span> {lesson.otherWay}</div>
            <div className="rounded-lg border border-[#242232] bg-[#13121a] p-2.5"><span className="font-mono font-bold text-[#34d399]">PASO 3 ✔</span> Comprueba al revés.</div>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#3b285c] bg-[#1b1629] p-3.5"><div className="text-[11px] font-extrabold uppercase text-[#f0abfc]">🔒 2. Fijo (Memorizar)</div><p className="mt-1.5 text-xs font-semibold leading-relaxed text-white">{lesson.keyRule}</p></div>
          <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5"><div className="text-[11px] font-extrabold uppercase text-[#fbbf24]">🔄 3. Qué cambia</div><p className="mt-1.5 text-xs leading-relaxed text-[#d4d4d8]">{lesson.whatChanges}</p></div>
        </div>
        {diagram && (
          <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5">
            <div className="text-[11px] font-extrabold uppercase text-[#f472b6]">{diagram.title}</div>
            <div className="mt-2 space-y-1.5 font-mono text-xs">{diagram.steps.map((st, idx) => { const k = `d_${idx}`, hid = hideAnswers && !revealed[k]; return (<div key={idx} onClick={revealKey(k)} className={`flex flex-wrap items-center justify-between gap-2 rounded border px-3 py-1.5 transition-all duration-300 ${hideAnswers ? 'cursor-pointer border-[#3b285c] hover:border-[#e879f9]' : 'border-transparent'} bg-[#13121a]`}><span className="font-bold text-[#93c5fd]">{st.left}</span><span className="font-black text-[#e879f9]">{st.arrow}</span><span className={`rounded px-1.5 py-0.5 font-bold transition-all duration-300 ${hid ? 'bg-[#272238] text-transparent blur-[5px]' : 'text-[#86efac] blur-0'}`}>{st.right}</span><span className={`text-[11px] transition-all duration-300 ${hid ? 'text-transparent blur-[4px]' : 'text-[#a1a1aa] blur-0'}`}>{st.note}</span></div>); })}</div>
          </div>
        )}
        {f !== null ? (
          <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[11px] font-extrabold uppercase text-[#f472b6]">📊 Tabla Visual del {f} (1 al 20)</div><div className="flex items-center gap-1.5"><button type="button" onClick={toggleShuffle} className="rounded-lg border border-[#4c1d95] bg-[#241b3a] px-2.5 py-1 text-[11px] font-bold text-[#f0abfc] hover:bg-[#7c3aed] hover:text-white">🔀 Mezclar orden</button>{isShuffled && <button type="button" onClick={(e) => { e.stopPropagation(); setOrderNums(Array.from({ length: 20 }, (_, i) => i + 1)); setCardOrder(studyCards.map((_, i) => i)); setIsShuffled(false); setRevealed({}); }} className="rounded-lg border border-[#3b285c] bg-[#181426] px-2 py-1 text-[11px] font-bold text-[#c4b5fd] hover:border-[#e879f9] hover:text-white">🔢 1–20</button>}</div></div>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 font-mono text-xs sm:grid-cols-2">{Array.from({ length: 10 }, (_, i) => (<div key={i} className="contents">{renderTableRow(f, orderNums[i])}{renderTableRow(f, orderNums[i + 10])}</div>))}</div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[11px] font-extrabold uppercase text-[#c4b5fd]">🎯 Tarjetas de Memoria Activa ({orderedCards.length} fichas)</div><button type="button" onClick={toggleShuffle} className="rounded-lg border border-[#4c1d95] bg-[#241b3a] px-2.5 py-1 text-[11px] font-bold text-[#f0abfc] hover:bg-[#7c3aed] hover:text-white">{isShuffled ? '🔢 Orden normal' : '🔀 Mezclar orden'}</button></div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">{orderedCards.map((card) => { const hid = hideAnswers && !revealed[card.id]; return (<div key={card.id} onClick={revealKey(card.id)} className={`rounded-lg border p-2.5 text-xs transition-all duration-300 ${hideAnswers ? 'cursor-pointer border-[#3b285c] hover:border-[#e879f9]' : 'border-[#242232]'} bg-[#13121a]`}><div className="font-mono text-[10px] font-bold text-[#a855f7]">{card.badge}</div><div className="mt-1 font-semibold text-[#e4e4e7]">{card.prompt}</div><div className={`mt-1.5 rounded px-2 py-1 font-semibold transition-all duration-300 ${hid ? 'bg-[#272238] text-transparent blur-[5px]' : 'bg-[#1a1826] text-[#86efac] blur-0'}`}>→ {card.answer}</div></div>); })}</div>
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#272536] bg-[#191822] p-3.5">
            <div className="text-[11px] font-extrabold uppercase text-[#f472b6]">🔁 4. Repeticiones (Toca al terminar cada ronda)</div>
            <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] font-bold">
              <button type="button" onClick={(e) => { e.stopPropagation(); updateReps((r) => ({ ...r, guia: Math.min(3, r.guia + 1) })); }} className="rounded-lg border border-[#3b285c] bg-[#272534] px-2.5 py-1 text-[#93c5fd] transition active:scale-95">Con guía: {reps.guia}/3 {reps.guia >= 3 ? '✔' : ''}</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); updateReps((r) => ({ ...r, solo: Math.min(5, r.solo + 1) })); }} className="rounded-lg border border-[#3b285c] bg-[#272534] px-2.5 py-1 text-[#c4b5fd] transition active:scale-95">Solo: {reps.solo}/5 {reps.solo >= 5 ? '✔' : ''}</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); updateReps((r) => ({ ...r, mix: Math.min(3, r.mix + 1) })); }} className="rounded-lg border border-[#3b285c] bg-[#272534] px-2.5 py-1 text-[#f0abfc] transition active:scale-95">Mezclado: {reps.mix}/3 {reps.mix >= 3 ? '✔' : ''}</button>
            </div>
            <ul className="mt-2.5 space-y-1 text-[11px] leading-snug text-[#a1a1aa]">
              <li><strong className="text-[#93c5fd]">• Con guía (0/3):</strong> Hazlo 3 veces mirando la tabla o tarjetas.</li>
              <li><strong className="text-[#c4b5fd]">• Solo (0/5):</strong> Tapa respuestas con <kbd className="rounded bg-[#272534] px-1 text-[#e4e4e7]">Ctrl</kbd> y dilo 5 veces sin ver.</li>
              <li><strong className="text-[#f0abfc]">• Mezclado (0/3):</strong> Pulsa <strong className="text-[#f0abfc]">Mezclar orden</strong> o juega en desorden 3 veces.</li>
            </ul>
          </div>
          <div className={`rounded-xl border p-3.5 transition-all duration-500 ${learned ? 'border-emerald-400 bg-emerald-950/50' : 'border-[#14532d] bg-[#0f2419]'}`}>
            <div className="text-[11px] font-extrabold uppercase text-[#86efac]">{learned ? '🏆 ¡Tema Dominado!' : '✅ 5. Criterio de dominio'}</div>
            <p className="mt-1.5 text-xs text-[#dcfce7]">Lo explicas simple en 10s, completas las {totalReps}/11 repeticiones y sacas 20/20 el sábado.</p>
          </div>
        </div>
      </div>
    </div>
  );
}



