import { useState } from 'react';
import { Phone, ShieldCheck, CheckCircle2, X } from 'lucide-react';
import { LogOut } from 'lucide-react';
import { auth, loginWithGoogle, logoutCloud, saveUserPhoneProfile } from '../utils/firebaseCloud';
import { STORAGE_KEYS } from '../utils/storage';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState(() => window.localStorage.getItem('linked_phone_v1') || '+51 ');
  const [savedPhone, setSavedPhone] = useState(false);

  const user = auth.currentUser;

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

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const clean = phone.replace(/\s+/g, '');
    if (clean.length < 9) {
      setError('Ingresa un número de celular válido (ej: +51 987654321).');
      return;
    }
    setLoading(true);
    try {
      await saveUserPhoneProfile(phone.trim());
      setSavedPhone(true);
      onSuccess();
      window.setTimeout(() => onClose(), 900);
    } catch (err: any) {
      setError(err?.message || 'No se pudo guardar el número en tu cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#3b285c] bg-[#161324] p-5 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2c263d] pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#e879f9]" />
            <h2 className="text-base font-extrabold">
              {user ? 'Tu cuenta y número asociado' : 'Guardar progreso en la nube'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[#a19bb5] hover:bg-[#252036] hover:text-white">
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
          <form onSubmit={handleSavePhone} className="mt-4 space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs">
              <p className="font-bold text-emerald-300">✅ Correo conectado:</p>
              <p className="mt-0.5 font-mono text-white">{user.email}</p>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#f5d0fe]">
                <Phone className="h-3.5 w-3.5 text-[#e879f9]" />
                <span>Asociar número de celular a este correo:</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+51 987654321"
                className="w-full rounded-xl border border-[#3b285c] bg-[#1b162b] px-3 py-2.5 text-xs text-white outline-none focus:border-[#e879f9]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] py-2.5 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-60"
            >
              {savedPhone ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  <span>¡Número asociado a tu correo!</span>
                </>
              ) : (
                <span>{loading ? 'Guardando...' : 'Guardar número en mi cuenta'}</span>
              )}
            </button>
            <button
              type="button"
              onClick={async () => {
                await logoutCloud();
                for (const k of STORAGE_KEYS) window.localStorage.removeItem(k);
                window.localStorage.removeItem('linked_phone_v1');
                onClose();
                window.location.reload();
              }}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-900/60 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}


