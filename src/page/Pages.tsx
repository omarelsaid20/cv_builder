import { Component, memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { valuesOf } from '../cv/look.ts';
import { sectionShows } from '../cv/shows.ts';
import type { Cv, Lang, Part } from '../cv/types.ts';
import { lists, type Values } from '../lists/index.ts';
import { TEXTS } from '../texts.ts';
import { cuts, measure, type Cut } from './breaks.ts';
import { loadFonts, needsOf, stackOf } from './fonts.ts';
import { Contacts, Head, Photo } from './Head.tsx';
import './page.css';
import { Section, Title } from './Section.tsx';

export const WIDE = 794, HIGH = 1123;         // A4 at 96 dots per inch
const MM = 96 / 25.4, PT = 96 / 72;
const EDGE = 12;                              // a window is this much wider than its column, for the colour behind an open part

type Column = { left: number; width: number };

/* where the columns stand, in pixels from the left */
function plan(v: Values, lang: Lang) {
  const x = v.marginX * MM, y = v.marginY * MM, two = v.columns === 2, tint = two && v.sideColour !== 'none', wide = WIDE - 2 * x, right = (v.sideAt === 'start') === (lang === 0);
  if (!two) return { x, y, main: { left: x, width: wide }, whole: true, tint, right, back: 0 };
  const back = Math.round(WIDE * 0.335), out = Math.min(x, 60), sideWide = tint ? back - out - 22 : Math.round((wide - 34) * 0.31);
  const side = tint ? out : x, main = tint ? back + 30 : x + sideWide + 34, mainWide = tint ? WIDE - back - 30 - x : wide - sideWide - 34;
  return {
    x, y, back, right, tint, whole: !tint || v.head === 'band',
    main: { left: right ? WIDE - main - mainWide : main, width: mainWide }, side: { left: right ? WIDE - side - sideWide : side, width: sideWide }
  };
}

/* The fonts of the look. The old ones stay until the new ones are loaded. Without internet the page is drawn with what is there. */
function useFonts(cv: Cv, lang: Lang, v: Values) {
  const font = lang ? v.fontEn : v.fontAr, head = (lang ? v.headFontEn : v.headFontAr) || font;
  const needs = useMemo(() => needsOf(cv, lang), [cv, lang]), want = [lang, font, head, ...needs.map((n) => Object.values(n).join(' ')).sort()].join();
  const [drawn, setDrawn] = useState<{ want: string; lang: Lang; font: string; head: string }>();
  useEffect(() => {
    let here = true;
    const done = () => { if (here) setDrawn({ want, lang, font, head }); };
    loadFonts(needs).then(done, done);
    return () => { here = false; };
  }, [want]);                                 // "want" stands for all the others
  const use = drawn?.lang === lang ? drawn : undefined;
  return { font: use?.font ?? font, head: use?.head ?? head, seen: !!use, ready: drawn?.want === want };
}

type Layout = { head: number; main: Cut[]; side: Cut[] };
const [EMPTY] = cuts([], 0), fresh: Layout = { head: 0, main: [EMPTY], side: [] };

type Look = { cv: Cv; lang: Lang; scale: number; open?: Part | null; guides?: true; first?: true; onReady?: (pages: number) => void };

/* first: only the first page */
function Sheets({ cv, lang, scale, open, guides, first, onReady }: Look): ReactNode {
  const root = useRef<HTMLDivElement>(null), [layout, setLayout] = useState(fresh);
  const { me } = cv, v = valuesOf(cv.look), p = plan(v, lang), fonts = useFonts(cv, lang, v), band = v.head === 'band', high = HIGH - 2 * p.y;

  useLayoutEffect(() => {
    const page = root.current!.querySelector('[data-page="0"]')!;
    const of = (name: string) => { const column = page.querySelector<HTMLElement>(`.${name} > .flow`); return column ? cuts(measure(column, scale, high), high) : []; };
    const next: Layout = { head: page.querySelector<HTMLElement>('.hd')!.offsetHeight, main: of('main'), side: of('side') };
    if (JSON.stringify(next) !== JSON.stringify(layout)) setLayout(next);
    else if (fonts.ready) onReady?.(Math.max(next.main.length, next.side.length));
  });

  const shown = cv.sections.filter((s) => !s.hidden), sideOnes = p.side ? shown.filter((s) => s.side) : [], mainOnes = p.side ? shown.filter((s) => !s.side) : shown;
  const nothing = !me.name[lang].trim() && !me.job[lang].trim() && !shown.some((s) => sectionShows(s, lang)), ghost = !!guides && nothing;
  const scaleOf = (key: string) => lists.fonts[lang].find((f) => f.key === key)?.scale ?? 1, textScale = scaleOf(fonts.font), headScale = scaleOf(fonts.head);
  const text = (points: number) => `${points * PT * textScale}px`, title = (points: number) => `${points * PT * headScale}px`;
  const css = {
    '--c': v.colour, '--fs': text(v.text), '--hz': title(v.text + v.titlePlus), '--nz': title(v.text + v.namePlus), '--hf': stackOf(fonts.head), '--jz': text(v.text + Math.min(4, v.namePlus / 4)),
    '--lh': (v.line / Math.sqrt(textScale)).toFixed(3), '--sg': `${v.gap * PT}px`, fontFamily: stackOf(fonts.font), transform: `scale(${scale})`, visibility: fonts.seen ? undefined : 'hidden'
  } as CSSProperties;

  const under = band ? layout.head + v.gap * PT * 1.1 - p.y : layout.head + v.gap * PT;      // where the columns start, below the header
  const headAt: CSSProperties = band ? { left: 0, top: 0, width: WIDE, padding: `${Math.max(26, p.y * 0.7)}px ${p.x}px` } : p.whole ? { left: p.x, top: p.y, width: WIDE - 2 * p.x } : { left: p.main.left, top: p.y, width: p.main.width };
  const list = (sections: Cv['sections'], side: boolean) => sections.map((s) => <Section key={s.id} section={s} lang={lang} v={v} side={side} open={open} ghost={ghost} />);
  const main = list(mainOnes, false), side = p.side && <>
    {!p.whole && me.photo && v.photo !== 'none' && <div className="phs" data-piece=""><Photo me={me} v={v} /></div>}
    {!p.whole && (ghost || [me.email, me.phone, me.city[lang], ...me.details.map((d) => d.fact + d.words[lang])].some((x) => x.trim())) && <section><div className="keep" data-piece=""><Title name={TEXTS.contact[lang]} v={v} side /><div data-part="me"><Contacts me={me} lang={lang} v={v} column /></div></div></section>}
    {list(sideOnes, true)}
  </>;
  const window = (name: string, at: Column, space: number, cut: Cut | undefined, inside: ReactNode) => cut && (
    <div className={`win ${name}`} style={{ left: at.left - EDGE, top: p.y - cut.up, width: at.width + 2 * EDGE, height: cut.up + cut.high + cut.down }}>
      <div className="flow" data-high={high} style={{ left: EDGE, top: cut.up, width: at.width, transform: `translateY(${-cut.top}px)` }}>{space > 0 && <div data-piece="" style={{ height: space }} />}{inside}</div>
    </div>
  );

  const pages = first ? 1 : Math.max(layout.main.length, layout.side.length);
  return (
    <div className="pages" ref={root}>{Array.from({ length: pages }, (_, n) => (
      <div key={n} className="pg" data-page={n} aria-hidden={n > 0 || undefined} style={{ width: WIDE * scale, height: HIGH * scale }}>
        <div className={`sheet dates-${v.dateAt}${v.titles === 'margin' ? ' margin' : ''}`} dir={lang ? 'ltr' : 'rtl'} lang={lang ? 'en' : 'ar'} style={css}>
          {p.tint && <div className={`back ${v.sideColour}`} style={{ width: p.back, [p.right ? 'right' : 'left']: 0, top: band && !n ? layout.head : 0 }} />}
          {!n && <Head me={me} lang={lang} v={v} whole={p.whole} ghost={!!guides} empty={nothing} open={open === 'me'} style={headAt} />}
          {window('main', p.main, under, layout.main[n], main)}
          {p.side && window(`side${p.tint ? ` ${v.sideColour}` : ''}`, p.side, p.whole ? under : 0, n ? layout.side[n] : layout.side[0] ?? EMPTY, side)}
        </div>
        {guides && pages > 1 && <p className="number">{TEXTS.pageOf[lang]} {n + 1} {TEXTS.of[lang]} {pages}</p>}
      </div>
    ))}</div>
  );
}

/* The CV page, for the editor and for the PDF. guides: page numbers, and the grey places of an empty CV. pick: a part of the page was pressed */
export function Pages({ pick, ...look }: Omit<Look, 'first'> & { pick?: (part: Part) => void }): ReactNode {
  if (!pick) return <Sheets {...look} />;
  const press = (e: MouseEvent) => { const part = (e.target as Element).closest<HTMLElement>('[data-part]')?.dataset.part; if (part) pick(part as Part); };
  return <div className="live" onClick={press}><Sheets {...look} /></div>;
}

/* A page that cannot be drawn is a white sheet, and the rest of the screen stays. */
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? null : this.props.children; }
}

/* The first page, for small pictures. A white sheet until it is near the screen and its fonts are loaded. template: with another template */
export const Small = memo(function Small({ cv, lang, width, template }: { cv: Cv; lang: Lang; width: number; template?: string }): ReactNode {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const watch = new IntersectionObserver((seen) => { if (seen.some((x) => x.isIntersecting)) setNear(true); }, { rootMargin: '300px' });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [near]);
  const drawn = useMemo(() => (template ? { ...cv, look: { ...cv.look, template } } : cv), [cv, template]);
  return <div className="small" ref={box} aria-hidden="true" style={{ width, height: (width * HIGH) / WIDE }}>{near && <Safe key={drawn.id + drawn.look.template}><Sheets cv={drawn} lang={lang} scale={width / WIDE} first /></Safe>}</div>;
});
