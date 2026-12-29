import { createRoot } from 'react-dom/client';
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
