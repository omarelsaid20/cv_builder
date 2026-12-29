/* The editor: Content or Design, and the CV page beside it. On a phone the page has its own tab, Preview. */
import { memo, useCallback, useDeferredValue, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { tidy } from '../cv/rules.ts';
import type { Part } from '../cv/types.ts';
import { Icon, type IconName } from '../page/icons.tsx';
import { keepFonts } from '../page/fonts.ts';
import { Pages, WIDE } from '../page/Pages.tsx';
import { usePlace, type Place, type Tab } from '../state/places.ts';
import { AddSection, Content } from './Content.tsx';
import { Design, type Group } from './Design.tsx';
import { Download } from './Download.tsx';
import { Form } from './Form.tsx';
import { LangSwitch, nameOf, Notice, NotKept, useApp, useWide } from './parts.tsx';

const Drawn = memo(Pages);

/* The CV page. open: this part is blue, and is scrolled into view. pick: a part was pressed. zoom: with a button that makes it bigger */
export function View({ open, pick, zoom, half }: { open?: Part; pick?: (part: Part) => void; zoom?: true; half?: true }): ReactNode {
  const { state, lang, t } = useApp(), cv = useDeferredValue(state.open!.now), box = useRef<HTMLDivElement>(null), [width, setWidth] = useState(0), [big, setBig] = useState(false);
  useLayoutEffect(() => {
    const it = box.current!, fit = () => setWidth(it.clientWidth), watch = new ResizeObserver(fit);
    fit(); watch.observe(it);
    return () => watch.disconnect();
  }, []);
  const edge = width > 600 ? 28 : 14, fit = Math.min((width - 2 * edge) / WIDE, 1.12), scale = big ? Math.max(1, fit * 1.6) : fit;

  /* A part can stand on a later page: every page holds all parts, and shows its own piece of them. */
  const shown = useRef<string>(undefined), want = open && open + lang;
  const follow = useCallback(() => {
    if (!want || shown.current === want) return;
    const it = box.current!, room = it.getBoundingClientRect();
    for (const part of it.querySelectorAll('.sheet .on')) {
      const a = part.getBoundingClientRect(), page = part.closest('.win, .pg')!.getBoundingClientRect(), top = Math.max(a.top, page.top), bottom = Math.min(a.bottom, page.bottom);
      if (bottom - top < 4) continue;
      shown.current = want;
      if (top < room.top + 8 || bottom > room.bottom - 8) it.scrollTo({ top: it.scrollTop + top - room.top - room.height / 3, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
  }, [want]);
  if (!want) shown.current = undefined;

  /* the same function at every change, so that typing does not draw the page twice */
  const latest = useRef(pick), press = useCallback((part: Part) => latest.current?.(part), []);
  useLayoutEffect(() => { latest.current = pick; });
  return <div className={`pvw${half ? ' half' : ''}`}>
    <div className="pv" ref={box} tabIndex={0} role="region" aria-label={t('view')}>
      {width > 0 && <div className="in" style={{ padding: edge }}><Drawn cv={cv} lang={lang} scale={scale} open={open} guides pick={pick && press} onReady={follow} /></div>}
    </div>
    {zoom && <button type="button" className="zoom" onClick={() => setBig(!big)}>{t(big ? 'small' : 'big')}</button>}
  </div>;
}

const TABS: { tab: Tab; icon: IconName; text: 'content' | 'design' | 'view' }[] = [{ tab: 'content', icon: 'text', text: 'content' }, { tab: 'design', icon: 'brush', text: 'design' }, { tab: 'preview', icon: 'page', text: 'view' }];

export function Editor(): ReactNode {
  const { app, state, lang, t } = useApp(), { place, go, swap, back } = usePlace(), wide = useWide(), { now: cv, past, next } = state.open!;
  const tab = place.tab === 'preview' && wide ? 'content' : place.tab ?? 'content', open = tab === 'content' ? place.open : undefined;
  const at = (more: Partial<Place>): Place => ({ screen: 'edit', cv: place.cv, from: place.from, tab, ...more }), home = () => go({ screen: 'home' });

  /* the first change of an example made a copy */
  useLayoutEffect(() => { if (cv.id !== place.cv) swap({ ...place, cv: cv.id, from: place.cv }); }, [cv.id]);

  /* entries that were left empty go away with their form */
  useLayoutEffect(() => { app.amend((now) => tidy(now, open)); }, [open]);
  useLayoutEffect(() => () => app.amend((now) => tidy(now)), []);

  useEffect(() => keepFonts(cv, lang ? 0 : 1), [cv, lang]);

  /* stays while one looks at Preview */
  const [group, setGroup] = useState<Group>('template');

  /* the list comes back where it was, with the focus on the card whose form was open */
  const list = useRef<{ top: number; part?: Part }>({ top: 0 });
  useLayoutEffect(() => { if (open) list.current.part = open; }, [open]);

  function show(part: Part) {
    if (part === open) return;
    const to = at({ tab: 'content', open: part });
    if (open) swap(to); else go(to);
  }
  function choose(tab: Tab) { list.current.part = undefined; swap(at({ tab })); }

  const tabs = <nav className="tabs">{TABS.slice(0, wide ? 2 : 3).map((x) => (
    <button key={x.tab} type="button" aria-current={tab === x.tab ? 'page' : undefined} onClick={() => choose(x.tab)}><Icon name={x.icon} /><span>{t(x.text)}</span></button>
  ))}</nav>;
  const panel = open ? <Form key={open + lang} part={open} close={back} /> : tab === 'content' ? <Content place={list} show={show} add={() => go(at({ sheet: 'add' }))} /> : <Design group={group} setGroup={setGroup} />;

  return <div className={`app ${wide ? 'wide' : 'narrow'}`}>
    <h1 className="unseen" tabIndex={-1}>{nameOf(cv, lang) || t('noname')}</h1>
    <header className="top">
      <button type="button" className="sq" aria-label={t('home')} onClick={home}><Icon name="home" /></button>
      {wide && <button type="button" className="brand" onClick={home}>{t('app')}</button>}
      {wide && tabs}
      <span className="gap" />
      <button type="button" className="sq" aria-label={t('undo')} disabled={!past.length} onClick={app.undo}><Icon name={lang ? 'undo' : 'redo'} /></button>
      {wide && <button type="button" className="sq" aria-label={t('redo')} disabled={!next.length} onClick={app.redo}><Icon name={lang ? 'redo' : 'undo'} /></button>}
      <LangSwitch />
      <button type="button" className="go" onClick={() => go(at({ open, sheet: 'download' }))}>{wide && <Icon name="down" />}{t('dl')}</button>
    </header>
    <NotKept />
    <main className="body">
      {!wide && tab === 'design' && <View half />}
      {tab === 'preview' ? <View open={place.lit} pick={show} zoom /> : <div className="panel" key={tab + (open ?? '')} onScroll={(e) => { if (tab === 'content' && !open) list.current.top = e.currentTarget.scrollTop; }}>{panel}</div>}
      {wide && <View open={open} pick={show} />}
    </main>
    {!wide && (open ? <div className="foot"><button type="button" className="go" onClick={back}>{t('done')}</button><button type="button" className="alt" onClick={() => go(at({ tab: 'preview', lit: open }))}>{t('view')}</button></div> : tabs)}
    {place.sheet === 'add' && <AddSection close={back} show={(part) => swap(at({ tab: 'content', open: part }))} />}
    {place.sheet === 'download' && <Download close={back} />}
    <Notice />
  </div>;
}
