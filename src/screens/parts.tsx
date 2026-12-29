/* Small pieces that several screens use. */
import { Component, createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import type { Cv, Lang } from '../cv/types.ts';
import { Icon } from '../page/icons.tsx';
import type { App } from '../state/app.ts';
import { TEXTS, type TextKey } from '../texts.ts';

export const Shared = createContext<App | null>(null);

/* the state, the actions, and the texts in the language of the screens */
export function useApp() {
  const app = useContext(Shared)!, state = useSyncExternalStore(app.on, app.get), { lang } = state;
  return { app, state, lang, t: (key: TextKey): string => TEXTS[key][lang] };
}

/* Is the window at least this wide? In em, so that a bigger text size counts. */
export function useWide(em = 56.25): boolean {
  const query = `(min-width:${em}em)`;
  return useSyncExternalStore((fn) => { const m = matchMedia(query); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); }, () => matchMedia(query).matches);
}

/* also for a CV that is broken */
export const nameOf = (cv: Cv, lang: Lang): string => cv.me?.name?.[lang]?.trim() ?? '';

/* the switch: the only place that names the other language */
export function LangSwitch(): ReactNode {
  const { app, lang, t } = useApp();
  return <button type="button" className="lang" lang={lang ? 'ar' : 'en'} onClick={() => app.setLang(lang ? 0 : 1)}>{t('lang')}</button>;
}

export function Back({ onClick }: { onClick: () => void }): ReactNode {
  const { t } = useApp();
  return <button type="button" className="sq" aria-label={t('back')} onClick={onClick}><Icon name="back" /></button>;
}

/* under the bar of every screen, when this browser keeps nothing */
export function NotKept(): ReactNode {
  const { state, t } = useApp();
  return !state.kept && <p className="warn">{t('notKept')}</p>;
}

const STAY: TextKey[] = ['badFile', 'needsNet', 'phBad'];      // a mistake stays until something else happens

/* A short message at the bottom. bin: a deleted CV can come back as long as the list is open. */
export function Notice({ bin }: { bin?: true }): ReactNode {
  const { app, state, t } = useApp(), { notice } = state, waits = bin && state.bin.length > 0;
  useEffect(() => {
    if (!notice || STAY.includes(notice.text)) return;
    const timer = setTimeout(() => app.tell(null), 6000);
    return () => clearTimeout(timer);
  }, [app, notice]);
  const text = notice?.text ?? (waits ? 'gone' : undefined), undo = notice ? notice.undo && app.undo : app.bringBack;
  return <div role="status">{text && <div className="toast"><span>{t(text)}</span>{undo && <button type="button" onClick={undo}>{t('undo')}</button>}</div>}</div>;
}

/* a screen that cannot be drawn: the CVs are still there, and so is the way to the list */
export class Safe extends Component<{ children: ReactNode; instead: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? this.props.instead : this.props.children; }
}
