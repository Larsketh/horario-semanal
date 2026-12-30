import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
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

  return createPortal(
    <div
      className="fixed inset-0 z-[999] flex h-[100dvh] w-screen items-center justify-center bg-[#06050a]/85 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        className={`w-full ${wide ? 'max-w-4xl' : 'max-w-3xl'} max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#581c87] bg-gradient-to-br from-[#181426] to-[#110f1a] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-6`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#2b2440] pb-3.5">
          <h2 id="modal-heading" className="text-lg font-extrabold text-[#f5d0fe] sm:text-xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#3b285c] bg-[#211a36] text-sm font-bold text-[#f5d0fe] transition hover:border-[#e879f9] hover:bg-[#312452] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
