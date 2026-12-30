import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { auth, loginWithGoogle, logoutCloud } from '../utils/firebaseCloud';
import { STORAGE_KEYS } from '../utils/storage';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = auth.currentUser;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'No se pudo iniciar sesión con Google.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[999] flex h-[100dvh] w-screen items-center justify-center bg-black/80 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#3b285c] bg-[#161324] p-5 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#2c263d] pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#e879f9]" />
            <h2 className="text-base font-extrabold">
              {user ? 'Cuenta conectada' : 'Guardar progreso en la nube'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#a19bb5] hover:bg-[#252036] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        {!user ? (
          <div className="mt-4 space-y-3">
            <p className="text-xs leading-relaxed text-[#c4b5fd]">
              Inicia sesión con tu correo de Google en 1 clic (sin contraseñas). Tu progreso es único y se guarda automáticamente para siempre.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogle}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-gray-900 shadow transition hover:bg-gray-100 disabled:opacity-60"
            >
              <span className="text-base font-black text-[#4285F4]">G</span>
              <span>{loading ? 'Conectando...' : 'Continuar con Google'}</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs">
              <p className="font-bold text-emerald-300">✅ Sesión activa:</p>
              <p className="mt-0.5 font-mono text-white">{user.email}</p>
              <p className="mt-1.5 text-[11px] text-emerald-200/80">
                Tu progreso se sincroniza automáticamente en la nube cada vez que estudias o apruebas un tema.
              </p>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logoutCloud();
                for (const k of STORAGE_KEYS) window.localStorage.removeItem(k);
                onClose();
                window.location.reload();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-900/60 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
