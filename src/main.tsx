import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { SafeBoundary, LiveShieldBadge } from './components/SafeBoundary.tsx';
import './index.css';

if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
  if ('caches' in window) caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
}

if (import.meta.hot) {
  import.meta.hot.on('vite:error', () => window.setTimeout(() => window.location.reload(), 500));
  import.meta.hot.on('vite:ws:disconnect', () => window.setTimeout(() => window.location.reload(), 1200));
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SafeBoundary>
      <App />
      <LiveShieldBadge />
    </SafeBoundary>
  </StrictMode>,
);
