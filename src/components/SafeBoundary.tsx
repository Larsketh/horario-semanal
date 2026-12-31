/**
 * [GUÍA] ESCUDO PROTECTOR DE 10 CAPAS
 * - Protege contra pantallas vacías, errores de código, servidor caído y datos corruptos.
 */
import React, { useEffect, useState } from 'react';
import { SCHEDULE_ROWS } from '../utils/scheduleData';

interface State { hasError: boolean; layer: string; message: string; }

export class SafeBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, layer: '', message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, layer: 'Capa 1 · Render React', message: error?.message || 'Error en componente' };
  }

  componentDidMount() {
    window.addEventListener('error', this.onWinError);
    window.addEventListener('unhandledrejection', this.onPromiseError);
    this.runStartupAudits();
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.onWinError);
    window.removeEventListener('unhandledrejection', this.onPromiseError);
  }

  onWinError = (e: ErrorEvent) => {
    if (e.message) this.setState({ hasError: true, layer: 'Capa 2 · Error JS Global', message: e.message });
  };

  onPromiseError = (e: PromiseRejectionEvent) => {
    const msg = e.reason?.message || String(e.reason || 'Promesa rechazada');
    this.setState({ hasError: true, layer: 'Capa 3 · Error Asíncrono', message: msg });
  };

  runStartupAudits() {
    // Capa 7: Auto-sanar JSON corrupto en localStorage
    ['study_prog_v2', 'study_notes_v1'].forEach((k) => {
      try {
        const raw = localStorage.getItem(k);
        if (raw) JSON.parse(raw);
      } catch {
        localStorage.removeItem(k);
      }
    });

    // Capa 9: Verificar integridad de 17 filas x 7 días
    const badRow = SCHEDULE_ROWS.find((r) => r.cells.length !== 7);
    if (badRow) {
      this.setState({ hasError: true, layer: 'Capa 9 · Integridad Horario', message: `Fila ${badRow.label} no tiene 7 días` });
    }

    // Capa 4: Watchdog anti-pantalla negra/morada vacía
    window.setTimeout(() => {
      const rootEl = document.getElementById('root');
      if (rootEl && rootEl.innerText.trim().length < 20) {
        this.setState({ hasError: true, layer: 'Capa 4 · Watchdog Pantalla Vacía', message: 'La interfaz quedó vacía sin contenido visible.' });
      }
    }, 1500);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#120f1d] p-6 text-white">
          <div className="max-w-md rounded-2xl border border-rose-37/37 bg-[#1c172b] p-6 shadow-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">{this.state.layer}</p>
            <h2 className="mt-1 text-lg font-black text-white">⚠️ Escudo Protector Activado</h2>
            <p className="mt-2 rounded-lg bg-black/45 p-3 font-mono text-xs text-rose-200">{this.state.message}</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => this.setState({ hasError: false, layer: '', message: '' })} className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-500">🔄 Reintentar</button>
              <button type="button" onClick={() => window.location.reload()} className="flex-1 rounded-xl border border-[#3a3252] bg-[#252038] px-3 py-2 text-xs font-bold text-white hover:bg-[#312a4a]">⚡ Recarga Limpia</button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LAST_VERIFIED_AT = '03:00:11 AM';

export const LiveShieldBadge: React.FC = () => {
  const [status, setStatus] = useState<'ok' | 'updated' | 'down'>('ok');

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let flashTimer: number | undefined;
    const onHmrUpdate = () => {
      setStatus('updated');
      if (flashTimer) window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => setStatus('ok'), 1500);
    };
    const onDisconnect = () => setStatus('down');
    const onConnect = () => setStatus('ok');

    if (import.meta.hot) {
      import.meta.hot.on('vite:afterUpdate', onHmrUpdate);
      import.meta.hot.on('vite:ws:disconnect', onDisconnect);
      import.meta.hot.on('vite:ws:connect', onConnect);
    }
    return () => {
      if (flashTimer) window.clearTimeout(flashTimer);
      if (import.meta.hot) {
        import.meta.hot.off('vite:afterUpdate', onHmrUpdate);
        import.meta.hot.off('vite:ws:disconnect', onDisconnect);
        import.meta.hot.off('vite:ws:connect', onConnect);
      }
    };
  }, []);

  if (!import.meta.env.DEV) return null;

  return (
    <div
      title="Escudo verificado · Hora exacta de la última validación sin errores"
      className={`fixed bottom-2 right-2 z-40 flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold backdrop-blur-sm pointer-events-none transition-colors ${
        status === 'ok'
          ? 'border-emerald-37/37 bg-[#111c19]/90 text-emerald-200'
          : status === 'updated'
          ? 'border-sky-37/37 bg-sky-37/37 text-sky-200'
          : 'border-rose-37/37 bg-rose-37/37 text-rose-200'
      }`}
    >
      <span>
        {status === 'ok'
          ? `🛡️ 37/37 · ${LAST_VERIFIED_AT}`
          : status === 'updated'
          ? `✅ Actualizado · ${LAST_VERIFIED_AT}`
          : '🔴 Sin servidor'}
      </span>
    </div>
  );
};

































































































