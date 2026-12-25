import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export function ModalShell({ open, title, onClose, children, wide = false }: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#06050a]/85 px-3 pt-3 pb-6 backdrop-blur-sm sm:px-5 sm:pt-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        className={`w-full ${wide ? 'max-w-4xl' : 'max-w-3xl'} max-h-[92dvh] overflow-y-auto rounded-2xl border border-[#581c87] bg-gradient-to-br from-[#181426] to-[#110f1a] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-6`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#2b2440] pb-3.5">
          <h2 id="modal-heading" className="text-lg font-extrabold text-[#f5d0fe] sm:text-xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#4c1d95] bg-[#261c3d] text-[#f5d0fe] transition hover:bg-[#6d28d9] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}


