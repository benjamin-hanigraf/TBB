'use client';
import { useEffect, useState } from 'react';
import { Modal, Btn } from './kit';

/** Keeps the installed app up to date by itself. When a newer version is live, the app reloads quietly the next time it is
 *  opened or brought back to the front (never while a window is open or something is being typed), then says "App updated". */
const MINE = process.env.NEXT_PUBLIC_BUILD_ID || 'dev';
const FLAG = 'tbb-app-updated';
const busy = () => !!document.querySelector('.ad-modal-bg') || !!document.activeElement?.closest?.('input,textarea,select,[contenteditable="true"]');

export default function Updater() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem(FLAG)) { sessionStorage.removeItem(FLAG); setShown(true); } } catch {}
    if (MINE === 'dev') return;
    let waiting = false; let last = 0;
    const check = async (force) => {
      if (!force && Date.now() - last < 60e3) return; last = Date.now();
      try {
        const r = await fetch('/api/version', { cache: 'no-store' }); if (!r.ok) return; const { build } = await r.json();
        if (!build || build === MINE || build === 'dev') return; waiting = true; apply();
      } catch {}
    };
    const apply = async () => {
      if (!waiting || document.visibilityState !== 'visible' || busy()) return;
      try { sessionStorage.setItem(FLAG, '1'); } catch {}
      try { const reg = await navigator.serviceWorker?.getRegistration('/manager'); await reg?.update(); } catch {}
      location.reload();
    };
    const onShow = () => { if (document.visibilityState === 'visible') { if (waiting) apply(); else check(true); } };
    check(true);
    const t = setInterval(() => (waiting ? apply() : check()), 5 * 60e3);           // also while the app stays open on a desk
    document.addEventListener('visibilitychange', onShow); window.addEventListener('focus', onShow); window.addEventListener('pageshow', onShow);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onShow); window.removeEventListener('focus', onShow); window.removeEventListener('pageshow', onShow); };
  }, []);
  if (!shown) return null;
  return (<Modal title="App updated" onClose={() => setShown(false)}>
    <p style={{ marginTop: 0 }}>You are on the latest version of the app. Nothing you saved has changed.</p>
    <div className="ad-actions full"><Btn icon="check" onClick={() => setShown(false)}>OK</Btn></div></Modal>);
}
