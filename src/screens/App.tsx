import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Safe } from '../page/Safe.tsx';
import type { App as Actions } from '../state/app.ts';
import { usePlace } from '../state/places.ts';
import { Editor } from './Editor.tsx';
import { Home } from './Home.tsx';
import { Shared, useApp } from './parts.tsx';
import { Pick } from './Pick.tsx';
import './screens.css';

function Screen(): ReactNode {
  const { app, state, lang, t } = useApp(), { place, go, swap } = usePlace(), { screen, cv } = place, first = useRef(true);

  useLayoutEffect(() => {
    const page = document.documentElement;
    page.lang = lang ? 'en' : 'ar'; page.dir = lang ? 'ltr' : 'rtl';
    document.title = t('app');
    try { localStorage.setItem('lang', page.lang); } catch { /* this browser keeps nothing */ }
  }, [lang]);

  useLayoutEffect(() => {
    if (screen !== 'home') app.emptyBin();
    if (screen !== 'edit') return app.closeCv();
    app.openCv(cv ?? '');
    if (!app.get().open) swap({ screen: 'home' });      // it was deleted
  }, [screen, cv]);

  /* a new screen: its title gets the focus, and an old message goes away */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    app.tell(null);
    document.querySelector<HTMLElement>('h1[tabindex]')?.focus({ preventScroll: true });
  }, [screen]);

  const sorry = <div className="crash" role="alert"><p>{t('crash')}</p><button type="button" className="go" onClick={() => go({ screen: 'home' })}>{t('home')}</button></div>;
  return <Safe key={screen} instead={sorry}>{screen === 'home' ? <Home /> : screen === 'pick' ? <Pick /> : state.open && <Editor />}</Safe>;
}

export const App = ({ app }: { app: Actions }): ReactNode => <Shared value={app}><Screen /></Shared>;
