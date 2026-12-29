import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import type { Lang } from './cv/types.ts';
import { App } from './screens/App.tsx';
import { createApp } from './state/app.ts';
import { openStore } from './state/store.ts';

/* the language of the last visit. At the first one, the language of the device */
function firstLang(): Lang {
  let last: string | null = null;
  try { last = localStorage.getItem('lang'); } catch { /* this browser keeps nothing */ }
  return (last ?? navigator.language).startsWith('ar') ? 0 : 1;
}

const app = await createApp(await openStore(), firstLang());
createRoot(document.getElementById('root')!).render(<App app={app} />);

/* The website is kept on the device, so it works without internet. A new version comes by itself, but only when nobody has pressed or typed anything
   since the page was opened, here or in another window: all windows change together. The others hold this lock, and get the new version at the next visit. */
const BUSY = 'busy';
let touched = false;
const touch = () => {
  if (touched) return;
  touched = true;
  void navigator.locks?.request(BUSY, { mode: 'shared' }, () => new Promise(() => {}));      // until this page is closed
};
for (const event of ['pointerdown', 'keydown', 'input']) addEventListener(event, touch, { capture: true, passive: true });

const update = registerSW({
  onNeedRefresh() { void navigator.locks?.request(BUSY, { ifAvailable: true }, async (free) => { if (free && !touched) await update(); }); }
});
