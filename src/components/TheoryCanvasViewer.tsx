import { useEffect, useRef, useState } from 'react';
import { Minimize2, ZoomIn, ZoomOut, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react';

export function TheoryCanvasViewer({ title, pdfUrl, children }: { step: number; title: string; pdfUrl?: string; children?: React.ReactNode }) {
  const [full, setFull] = useState(false);
  const [zoomPct, setZoomPct] = useState(100);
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

  const applyZoomAt = (nextZoomRaw: number, clientX: number, clientY: number) => {
    const nextZoom = Math.min(260, Math.max(50, Math.round(nextZoomRaw)));
    const ratio = nextZoom / zoomPct;
    if (ratio === 1) return;
    setZoomPct(nextZoom);
    setPos((prev) => ({
      x: Math.round(clientX - (clientX - prev.x) * ratio),
      y: Math.round(clientY - (clientY - prev.y) * ratio),
    }));
  };

  const enterFullscreen = async () => {
    setFull(true);
    setZoomPct(100);
    setPos({ x: 0, y: 0 });
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {}
  };

  const exitFullscreen = async () => {
    setFull(false);
    setZoomPct(100);
    setPos({ x: 0, y: 0 });
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {}
  };

  useEffect(() => {
    if (!full) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    revealHud();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        exitFullscreen();
      } else if (e.key === 'ArrowDown') {
        setPos((prev) => ({ ...prev, y: prev.y - 140 }));
      } else if (e.key === 'ArrowUp') {
        setPos((prev) => ({ ...prev, y: Math.min(60, prev.y + 140) }));
      }
    };

    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setFull(false);
        setZoomPct(100);
        setPos({ x: 0, y: 0 });
      }
    };

    window.addEventListener('keydown', onKey, true);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [full]);

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    revealHud();
    if (zoomPct > 115) {
      setZoomPct(100);
      setPos({ x: 0, y: 0 });
      return;
    }
    applyZoomAt(170, e.clientX, e.clientY);
  };

  if (full) {
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={handleDoubleClick}
        onWheel={(e) => {
          revealHud();
          if (e.shiftKey) {
            setPos((prev) => ({ ...prev, y: prev.y - e.deltaY * 0.9 }));
          } else {
            const stepZoom = e.deltaY < 0 ? 12 : -12;
            applyZoomAt(zoomPct + stepZoom, e.clientX, e.clientY);
          }
        }}
        onMouseDown={(e) => {
          revealHud();
          if (e.button === 0 || e.button === 2) {
            e.preventDefault();
            setPan(true);
            start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
          }
        }}
        onMouseMove={(e) => {
          revealHud();
          if (pan) {
            setPos({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
          }
        }}
        onMouseUp={() => setPan(false)}
        onMouseLeave={() => setPan(false)}
        className={`fixed -inset-1 z-[9999] overflow-hidden bg-[#16151c] text-white select-none ${pan ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <div
          className={`fixed top-0 right-0 left-0 z-20 flex items-center justify-between border-b border-[#2e2447]/80 bg-[#141122]/90 px-5 py-2.5 text-xs backdrop-blur-md transition-all duration-300 ${
            hudVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-[#f0abfc]">{title}</span>
            <span className="hidden text-[#a19bb5] md:inline">
              🖱️ Arrastra con clic izquierdo: mover · Rueda: zoom al puntero · Doble clic: acercar/centrar · ESC: salir
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                applyZoomAt(zoomPct - 15, window.innerWidth / 2, window.innerHeight / 2);
              }}
              className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#f5d0fe] hover:bg-[#7c3aed]"
              title="Alejar"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="w-12 text-center font-mono font-bold text-[#c4b5fd]">{zoomPct}%</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                applyZoomAt(zoomPct + 15, window.innerWidth / 2, window.innerHeight / 2);
              }}
              className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#f5d0fe] hover:bg-[#7c3aed]"
              title="Acercar"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setZoomPct(100); setPos({ x: 0, y: 0 }); }}
              className="rounded-lg border border-[#3b285c] bg-[#1e1830] p-1.5 text-[#c4b5fd] hover:text-white"
              title="Centrar vista"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); exitFullscreen(); }}
              className="ml-2 inline-flex items-center gap-1 rounded-lg bg-[#e11d48] px-3 py-1.5 font-extrabold text-white hover:bg-[#be123c]"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Salir (ESC)</span>
            </button>
          </div>
        </div>

        <div
          className={`fixed right-5 bottom-5 z-20 flex flex-col gap-2 transition-all duration-300 ${
            hudVisible ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-6 opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setPos((prev) => ({ ...prev, y: Math.min(60, prev.y + 180) })); }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4c1d95] bg-[#1b152d]/90 text-[#f5d0fe] shadow-lg backdrop-blur transition hover:bg-[#7c3aed] hover:text-white"
            title="Subir"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setPos((prev) => ({ ...prev, y: prev.y - 180 })); }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4c1d95] bg-[#1b152d]/90 text-[#f5d0fe] shadow-lg backdrop-blur transition hover:bg-[#7c3aed] hover:text-white"
            title="Bajar"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>

        <div
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${zoomPct / 100})`,
            transformOrigin: '0 0',
          }}
          className={`w-full pt-14 will-change-transform ${pan ? '' : 'transition-transform duration-150 ease-out'}`}
        >
          {pdfUrl ? (
            <iframe
              key={`${pdfUrl}-${zoomPct}`}
              src={`${encodeURI(pdfUrl)}#toolbar=0&navpanes=0&scrollbar=0&zoom=${zoomPct}`}
              title={title}
              className="pointer-events-none -ml-[8px] h-[calc(100%+48px)] w-[calc(100%+28px)] max-w-none border-0 bg-[#282828]"
            />
          ) : (
            children
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={enterFullscreen}
      title="Haz clic para abrir en pantalla completa"
      className="cursor-pointer overflow-hidden rounded-xl border border-[#3b285c] bg-[#1c1b22] transition hover:border-[#e879f9]"
    >
      {pdfUrl ? (
        <iframe
          src={`${encodeURI(pdfUrl)}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          title={title}
          className="pointer-events-none -ml-[8px] h-[450px] w-[calc(100%+28px)] max-w-none border-0 bg-[#282828]"
        />
      ) : (
        children
      )}
    </div>
  );
}
