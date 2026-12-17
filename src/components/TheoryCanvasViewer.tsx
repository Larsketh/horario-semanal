import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export function TheoryCanvasViewer({ title, pdfUrl, children }: { step: number; title: string; pdfUrl?: string; children?: React.ReactNode }) {
  const [full, setFull] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [pan, setPan] = useState(false);
  const start = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setFull(false); setScale(1); setPos({ x: 0, y: 0 }); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [full]);

  const body = pdfUrl ? (
    <iframe src={`${encodeURI(pdfUrl)}#toolbar=0&navpanes=0`} title={title} className={`w-full rounded-xl border-0 bg-[#12151c] ${full ? 'h-[85vh]' : 'h-[400px]'}`} />
  ) : children;

  if (full) {
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        onMouseDown={(e) => { if (e.button === 2) { e.preventDefault(); setPan(true); start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; } }}
        onMouseMove={(e) => { if (pan) setPos({ x: e.clientX - start.current.x, y: e.clientY - start.current.y }); }}
        onMouseUp={() => setPan(false)}
        onMouseLeave={() => setPan(false)}
        className={`fixed inset-0 z-[9999] flex flex-col bg-[#0b0914] text-white select-none ${pan ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <div className="flex items-center justify-between border-b border-[#2e2447] bg-[#141122] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-[#f0abfc]">{title}</span>
            <span className="hidden text-[#a19bb5] sm:inline">🖱️ Mantén clic derecho y mueve para desplazarte · ESC para salir</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setScale((s) => Math.max(0.5, +(s - 0.15).toFixed(2)))} className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#f5d0fe]"><ZoomOut className="h-4 w-4" /></button>
            <span className="w-12 text-center font-mono font-bold text-[#c4b5fd]">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => setScale((s) => Math.min(2.5, +(s + 0.15).toFixed(2)))} className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#f5d0fe]"><ZoomIn className="h-4 w-4" /></button>
            <button type="button" onClick={() => { setScale(1); setPos({ x: 0, y: 0 }); }} className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#c4b5fd]"><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={() => { setFull(false); setScale(1); setPos({ x: 0, y: 0 }); }} className="ml-2 inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-3 py-1.5 font-extrabold text-white"><Minimize2 className="h-3.5 w-3.5" /><span>Salir (ESC)</span></button>
          </div>
        </div>
        <div className="relative flex-1 overflow-auto p-4">
          <div style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, transformOrigin: 'top center' }} className="mx-auto max-w-6xl">
            {body}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={() => setFull(true)} className="group cursor-pointer rounded-xl border border-[#3b285c] bg-[#120f1d] p-3 transition hover:border-[#e879f9]">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-bold text-[#c4b5fd]">📄 Ficha PDF (haz clic para pantalla completa)</span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-[#7c3aed]/30 px-2.5 py-1 font-extrabold text-[#f5d0fe] group-hover:bg-[#7c3aed] group-hover:text-white"><Maximize2 className="h-3.5 w-3.5" /><span>Pantalla completa</span></span>
      </div>
      {body}
    </div>
  );
}
