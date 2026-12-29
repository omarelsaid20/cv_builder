/* Small pieces that several screens use. */
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import type { Cv, Lang } from '../cv/types.ts';
import { Icon } from '../page/icons.tsx';
import type { App } from '../state/app.ts';
import { fill, TEXTS, type TextKey } from '../texts.ts';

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

/* A window over the screen. The Back button of the phone closes it too, because it is a place. */
export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }): ReactNode {
  const { t } = useApp(), box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const it = box.current!; it.showModal(); return () => it.close(); }, []);
  return <dialog ref={box} aria-labelledby="dialog" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === box.current) close(); }}>
    <div className="dg">
      <div className="dh"><h2 id="dialog" tabIndex={-1}>{title}</h2><button type="button" className="sq" aria-label={t('close')} onClick={close}><Icon name="close" /></button></div>
      {children}
    </div>
  </dialog>;
}

/* The handle that moves a card: drag it, or use the up and down keys. The cards are the elements with data-card beside each other.
   While it is dragged nothing changes places in the page, because some phones then lose the finger. */
export function Grip({ name, at, of, move }: { name: string; at: number; of: number; move(from: number, to: number): void }): ReactNode {
  const { t } = useApp(), [said, setSaid] = useState('');

  function drag(e: PointerEvent<HTMLButtonElement>) {
    if (e.button || of < 2) return;
    const grip = e.currentTarget, held = grip.closest<HTMLElement>('[data-card]')!, cards = [...held.parentElement!.children].filter((x): x is HTMLElement => x instanceof HTMLElement && 'card' in x.dataset);
    const boxes = cards.map((x) => x.getBoundingClientRect()), mine = boxes[at], start = e.clientY, last = boxes.length - 1, middle = (n: number) => (boxes[n].top + boxes[n].bottom) / 2;
    const room = mine.height + (at < last ? boxes[at + 1].top - mine.bottom : mine.top - boxes[at - 1].bottom);
    let to = at;
    grip.setPointerCapture(e.pointerId);
    held.classList.add('held');
    const go = (ev: globalThis.PointerEvent) => {
      const by = Math.max(boxes[0].top - mine.top, Math.min(boxes[last].bottom - mine.bottom, ev.clientY - start));
      to = at;
      if (by > 0) while (to < last && mine.bottom + by > middle(to + 1)) to++;
      else while (to > 0 && mine.top + by < middle(to - 1)) to--;
      cards.forEach((card, n) => { const shift = n === at ? by : n > at && n <= to ? -room : n < at && n >= to ? room : 0; card.style.transform = shift ? `translateY(${shift}px)` : ''; });
    };
    const end = (ev: globalThis.PointerEvent) => {
      grip.removeEventListener('pointermove', go); grip.removeEventListener('pointerup', end); grip.removeEventListener('pointercancel', end);
      held.classList.remove('held');
      for (const card of cards) card.style.transform = '';
      if (ev.type === 'pointerup' && to !== at) move(at, to);
    };
    grip.addEventListener('pointermove', go); grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  }

  function key(e: KeyboardEvent) {
    const to = at + (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0);
    if (to === at) return;
    e.preventDefault();
    if (to < 0 || to >= of) return;
    move(at, to);
    setSaid(fill(t('moved'), { name, n: to + 1, all: of }));
  }
  return <><button type="button" className="grip" aria-label={`${t('drag')}: ${name}`} onPointerDown={drag} onKeyDown={key}><Icon name="grip" /></button><span className="unseen" role="status">{said}</span></>;
}
