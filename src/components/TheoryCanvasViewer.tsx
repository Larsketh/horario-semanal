import { useEffect, useRef, useState } from 'react';
import { Minimize2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export function TheoryCanvasViewer({ title, pdfUrl, children }: { step: number; title: string; pdfUrl?: string; children?: React.ReactNode }) {
  const [full, setFull] = useState(false);
  const [scale, setScale] = useState(1.25);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [pan, setPan] = useState(false);
  const [hudVisible, setHudVisible] = useState(true);
  const start = useRef({ x: 0, y: 0 });
  const hideTimer = useRef<number | null>(null);

  const revealHud = () => {
    setHudVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setHudVisible(false), 2500);
  };

  useEffect(() => {
    if (!full) return;
    revealHud();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setFull(false);
        setScale(1.25);
        setPos({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [full]);

  const body = pdfUrl ? (
    <iframe
      src={`${encodeURI(pdfUrl)}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
      title={title}
      className={`pointer-events-none w-full border-0 bg-[#12151c] ${full ? 'h-[140vh]' : 'h-[450px] rounded-xl'}`}
    />
  ) : children;

  if (full) {
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        onWheel={(e) => {
          revealHud();
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.12 : -0.12;
            setScale((s) => Math.min(3, Math.max(0.7, +(s + delta).toFixed(2))));
          } else {
            setPos((prev) => ({ ...prev, y: prev.y - e.deltaY * 0.85 }));
          }
        }}
        onMouseDown={(e) => {
          revealHud();
          if (e.button === 2) {
            e.preventDefault();
            setPan(true);
            start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
          }
        }}
        onMouseMove={(e) => {
          revealHud();
          if (pan) setPos({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
        }}
        onMouseUp={() => setPan(false)}
        onMouseLeave={() => setPan(false)}
        className={`fixed inset-0 z-[9999] overflow-hidden bg-[#0b0914] text-white select-none ${pan ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <div
          className={`fixed top-0 right-0 left-0 z-10 flex items-center justify-between border-b border-[#2e2447] bg-[#141122]/95 px-4 py-2 text-xs backdrop-blur transition-opacity duration-300 ${
            hudVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-[#f0abfc]">{title}</span>
            <span className="hidden text-[#a19bb5] sm:inline">🖱️ Rueda: bajar/subir · Ctrl+Rueda: zoom · Clic derecho: arrastrar · ESC: salir</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setScale((s) => Math.max(0.7, +(s - 0.15).toFixed(2)))} className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#f5d0fe]"><ZoomOut className="h-4 w-4" /></button>
            <span className="w-12 text-center font-mono font-bold text-[#c4b5fd]">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => setScale((s) => Math.min(3, +(s + 0.15).toFixed(2)))} className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#f5d0fe]"><ZoomIn className="h-4 w-4" /></button>
            <button type="button" onClick={() => { setScale(1.25); setPos({ x: 0, y: 0 }); }} className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#c4b5fd]"><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={() => { setFull(false); setScale(1.25); setPos({ x: 0, y: 0 }); }} className="ml-2 inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-3 py-1.5 font-extrabold text-white"><Minimize2 className="h-3.5 w-3.5" /><span>Salir (ESC)</span></button>
          </div>
        </div>

        <div
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, transformOrigin: 'top center' }}
          className="h-full w-full pt-4"
        >
          {body}
        </div>
      </div>
    );
  }

  return (
    <div onClick={() => setFull(true)} title="Haz clic para abrir en pantalla completa" className="cursor-pointer overflow-hidden rounded-xl border border-[#3b285c] bg-[#120f1d] transition hover:border-[#e879f9]">
      {body}
    </div>
  );
}
