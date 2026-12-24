import { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, Mail, KeyRound } from 'lucide-react';
import { confirmPasswordReset, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../utils/firebaseCloud';

const ALLOWED_EMAIL = 'marvinquiroz525@gmail.com';
async function sha256Hex(t: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.trim()));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}

export function PrivateGate({ onUnlock }: { onUnlock: () => void }) {
  const q = new URLSearchParams(window.location.search);
  const code = q.get('mode') === 'resetPassword' ? q.get('oobCode') : null;
  const [pwd, setPwd] = useState(''), [pwd2, setPwd2] = useState(''), [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false), [err, setErr] = useState(''), [msg, setMsg] = useState('');

  useEffect(() => {
    if (code) return;
    if (localStorage.getItem('horario_trusted_device_v1') === '1') {
      sessionStorage.setItem('horario_unlocked_v1', '1');
      onUnlock();
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && u.email?.toLowerCase() === ALLOWED_EMAIL) {
        localStorage.setItem('horario_trusted_device_v1', '1');
        sessionStorage.setItem('horario_unlocked_v1', '1');
        onUnlock();
      }
    });
    return () => unsub();
  }, [code, onUnlock]);

  const grantAccess = () => {
    sessionStorage.setItem('horario_unlocked_v1', '1');
    if (remember) localStorage.setItem('horario_trusted_device_v1', '1');
    onUnlock();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwd.trim()) return;
    setLoading(true); setErr('');
    const h = await sha256Hex(pwd);
    if (code) {
      if (pwd.trim().length < 6) { setErr('Mínimo 6 caracteres.'); setLoading(false); return; }
      if (pwd.trim() !== pwd2.trim()) { setErr('Las contraseñas no coinciden.'); setLoading(false); return; }
      try {
        await confirmPasswordReset(auth, code, pwd.trim());
        localStorage.setItem('horario_pwd_hash_v1', h);
        window.history.replaceState({}, '', window.location.pathname);
        setMsg('✔ Contraseña actualizada. Ya puedes ingresar.'); setPwd(''); setPwd2('');
      } catch { setErr('Enlace vencido o usado. Pide otro.'); }
      setLoading(false); return;
    }
    try {
      await signInWithEmailAndPassword(auth, ALLOWED_EMAIL, pwd.trim());
      localStorage.setItem('horario_pwd_hash_v1', h);
      grantAccess();
    } catch {
      if (h === localStorage.getItem('horario_pwd_hash_v1')) grantAccess();
      else setErr('Contraseña incorrecta.');
    }
    setLoading(false);
  };

  const handleReset = async () => {
    setLoading(true); setErr(''); setMsg('');
    try {
      auth.languageCode = 'es';
      await sendPasswordResetEmail(auth, ALLOWED_EMAIL, { url: window.location.origin + window.location.pathname });
      setMsg('✔ Enlace enviado en español a tu correo autorizado.');
    } catch { setErr('Error al enviar correo. Revisa tu conexión.'); }
    setLoading(false);
  };
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b0a10] px-4 text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 select-none opacity-45 blur-md">
        <div className="mx-auto max-w-[1300px] p-5">
          <div className="mb-4 h-24 rounded-2xl border border-[#2c263d] bg-[#141220]" />
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {Array.from({ length: 24 }).map((_, i) => <div key={i} className={`h-20 rounded-xl border border-[#2c263d] ${i % 3 === 0 ? 'bg-[#2a1945]' : 'bg-[#14121e]'}`} />)}
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-sm rounded-2xl border border-[#3b285c] bg-[#141220]/95 p-6 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#6d28d9] bg-[#24163d] text-[#e879f9]">
          {code ? <KeyRound className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
        </div>
        <h1 className="mt-4 text-center text-xl font-black">{code ? 'Nueva Contraseña' : 'Horario Privado'}</h1>
        <p className="mt-1 text-center text-xs text-[#a19bb5]">{code ? 'Escribe tu nueva clave (mín. 6 caracteres)' : 'Ingresa tu contraseña para acceder'}</p>
        <div className="relative mt-5">
          <input type={show ? 'text' : 'password'} value={pwd} onChange={(e) => { setPwd(e.target.value); setErr(''); }} placeholder={code ? 'Nueva contraseña...' : 'Contraseña...'} autoFocus className="w-full rounded-xl border border-[#4c1d95] bg-[#1b162b] px-3.5 py-3 pr-10 text-sm font-bold text-white focus:border-[#e879f9] focus:outline-none" />
          <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-[#a19bb5]">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
        {code && <input type={show ? 'text' : 'password'} value={pwd2} onChange={(e) => { setPwd2(e.target.value); setErr(''); }} placeholder="Repite la nueva contraseña..." className="mt-3 w-full rounded-xl border border-[#4c1d95] bg-[#1b162b] px-3.5 py-3 text-sm font-bold text-white focus:border-[#e879f9] focus:outline-none" />}
        {!code && (
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#c4b5fd]">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#c026d3]" />
            <span>Recordar este dispositivo (no volver a pedir clave aquí)</span>
          </label>
        )}
        {err && <p className="mt-2 text-center text-xs font-bold text-rose-400">✘ {err}</p>}
        {msg && <p className="mt-2 rounded-lg border border-emerald-500/40 bg-emerald-950/60 p-2 text-center text-xs font-semibold text-emerald-300">{msg}</p>}
        <button type="submit" disabled={loading} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] py-3 text-sm font-extrabold text-white">
          <ShieldCheck className="h-4 w-4" /><span>{loading ? 'Procesando...' : code ? 'Guardar Nueva Contraseña' : 'Desbloquear Horario'}</span>
        </button>
        {!code && <button type="button" disabled={loading} onClick={handleReset} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#3b285c] bg-[#1b162b] py-2 text-xs font-semibold text-[#c4b5fd] hover:border-[#e879f9]"><Mail className="h-3.5 w-3.5" /><span>Cambiar / restablecer contraseña por correo</span></button>}
      </form>
    </div>
  );
}
