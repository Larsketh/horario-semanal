import { useState } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import { Phone, ShieldCheck, X } from 'lucide-react';
import { loginWithGoogle, sendPhoneSmsCode } from '../utils/firebaseCloud';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState('+51 ');
  const [smsCode, setSmsCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);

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

  const handleSendSms = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = phoneInput.replace(/\s+/g, '');
    const formatted = cleaned.startsWith('+') ? cleaned : `+51${cleaned}`;
    if (formatted.length < 10) {
      setError('Ingresa un número válido (ej: +51 987654321).');
      return;
    }
    setLoading(true);
    try {
      const conf = await sendPhoneSmsCode(formatted, 'recaptcha-sms-box');
      setConfirmation(conf);
    } catch (err: any) {
      setError(err?.message || 'No se pudo enviar el código SMS.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setError(null);
    setLoading(true);
    try {
      await confirmation.confirm(smsCode.trim());
      onSuccess();
      onClose();
    } catch {
      setError('Código incorrecto o vencido. Intenta de nuevo.');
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
            <h2 className="text-base font-extrabold">Guardar progreso en la nube</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#a19bb5] hover:bg-[#252036] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#c4b5fd]">
          Inicia sesión con tu correo o celular sin crear contraseñas. Tu progreso es único y se sincroniza automáticamente en cualquier dispositivo.
        </p>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-gray-900 shadow transition hover:bg-gray-100 disabled:opacity-60"
          >
            <span className="text-base font-black text-[#4285F4]">G</span>
            <span>{loading && !showPhone ? 'Conectando...' : 'Continuar con Google'}</span>
          </button>

          {!showPhone ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowPhone(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#3b285c] bg-[#1e1830] px-4 py-2.5 text-xs font-bold text-[#f5d0fe] transition hover:border-[#e879f9]"
            >
              <Phone className="h-4 w-4 text-[#c084fc]" />
              <span>Continuar con Número de Celular (SMS)</span>
            </button>
          ) : !confirmation ? (
            <form onSubmit={handleSendSms} className="space-y-2 rounded-xl border border-[#352754] bg-[#120f1d] p-3">
              <label className="block text-[11px] font-bold text-[#c4b5fd]">
                Número de celular (incluye +51 para Perú):
              </label>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+51 987654321"
                className="w-full rounded-lg border border-[#3b285c] bg-[#1b162b] px-3 py-2 text-xs text-white outline-none focus:border-[#e879f9]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-gradient-to-r from-[#9333ea] to-[#c026d3] py-2 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-60"
              >
                {loading ? 'Enviando SMS...' : 'Enviar código de verificación'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifySms} className="space-y-2 rounded-xl border border-[#352754] bg-[#120f1d] p-3">
              <label className="block text-[11px] font-bold text-[#86efac]">
                Ingresa el código de 6 dígitos enviado a tu celular:
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={smsCode}
                onChange={(e) => setSmsCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-lg border border-[#3b285c] bg-[#1b162b] px-3 py-2 text-center font-mono text-sm tracking-widest text-white outline-none focus:border-[#e879f9]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-60"
              >
                {loading ? 'Verificando...' : 'Confirmar código e iniciar sesión'}
              </button>
            </form>
          )}
        </div>

        <div id="recaptcha-sms-box" />
      </div>
    </div>
  );
}
