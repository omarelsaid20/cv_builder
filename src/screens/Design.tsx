/* The Design tab: template, font, sizes, colour, titles and layout. On a phone one group at a time, under half of the page. */
import { useDeferredValue, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { EXAMPLES } from '../cv/examples.ts';
import { valuesOf } from '../cv/look.ts';
import { setTemplate, written } from '../cv/rules.ts';
import type { Look } from '../cv/types.ts';
import names from '../lists/font-names.json';
import { lists, type Choice, type Font, type Values } from '../lists/index.ts';
import { loadFonts, needsOf } from '../page/fonts.ts';
import { Small } from '../page/Pages.tsx';
import { Title } from '../page/Section.tsx';
import type { TextKey } from '../texts.ts';
import { useApp, useWide } from './parts.tsx';

export type Group = 'template' | 'font' | 'size' | 'colour' | 'titles' | 'layout';
const GROUPS: [Group, TextKey][] = [['template', 'gTpl'], ['font', 'gFont'], ['size', 'gSize'], ['colour', 'gCol'], ['titles', 'gHead'], ['layout', 'gLay']];
const SIZES: Partial<Record<keyof Values, TextKey>> = { text: 'ts', titlePlus: 'hz', namePlus: 'nz', line: 'lh', gap: 'sg', marginX: 'mx', marginY: 'my' };
const DRAWN: Partial<Record<string, { width: number; height: number; path: string }>> = names;

function Seg<T extends string | number>({ name, value, choices, onChange }: { name: string; value: T; choices: { value: T; name: string }[]; onChange: (value: T) => void }): ReactNode {
  return <div className="seg" role="group" aria-label={name}>{choices.map((c) => <button key={c.value} type="button" aria-pressed={value === c.value} onClick={() => onChange(c.value)}>{c.name}</button>)}</div>;
}

/* the name of a font in its own letters, without loading it */
function FontName({ font }: { font: Font }): ReactNode {
  const drawn = DRAWN[font.key];
  return drawn ? <svg aria-hidden="true" viewBox={`0 0 ${drawn.width} ${drawn.height}`} style={{ width: `${drawn.width / 16}rem`, height: `${drawn.height / 16}rem` }}><path d={drawn.path} fill="currentColor" /></svg> : <span>{font.name}</span>;
}

/* group: the open one on a phone */
export function Design({ group, setGroup }: { group: Group; setGroup: (group: Group) => void }): ReactNode {
  const { app, state, lang, t } = useApp(), wide = useWide(), { now: cv } = state.open!, v = valuesOf(cv.look), later = useDeferredValue(cv), box = useRef<HTMLDivElement>(null);
  const change = (make: (look: Look) => Look, tag?: string) => app.change((now) => ({ ...now, look: make(now.look) }), tag);
  const set = (more: Partial<Values>, tag?: string) => change((look) => ({ ...look, changes: { ...look.changes, ...more } }), tag);

  useEffect(() => {
    if (!wide) for (const x of box.current!.querySelectorAll('.pills [aria-pressed=true],.tpls [aria-pressed=true]')) x.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [group, lang, wide]);

  /* A font is chosen when its files are here, so the page never shows another one for it. The last press counts. */
  const [part, setPart] = useState<'text' | 'head'>('text'), [waiting, setWaiting] = useState(''), wanted = useRef('');
  useEffect(() => () => { wanted.current = ''; }, []);
  const fontKey = part === 'text' ? (lang ? 'fontEn' : 'fontAr') : lang ? 'headFontEn' : 'headFontAr';
  async function choose(font: string) {
    const more = { [fontKey]: font }, mine = `${fontKey} ${font}`;
    wanted.current = mine; setWaiting(font);
    const here = await loadFonts(needsOf({ ...cv, look: { ...cv.look, changes: { ...cv.look.changes, ...more } } }, lang)).then(() => true, () => false);
    if (wanted.current !== mine) return;
    wanted.current = ''; setWaiting('');
    if (here) { set(more); app.tell(null); } else app.tell({ text: 'needsNet' });
  }

  function step({ key, from, to, step }: (typeof lists.sizes)[number]) {
    const name = t(SIZES[key]!), value = v[key] as number, shown = key === 'titlePlus' || key === 'namePlus' ? v.text + value : value;
    const go = (by: number) => set({ [key]: Math.min(to, Math.max(from, Math.round((value + by) * 10) / 10)) }, `size ${key}`);
    return <div className="step" role="group" aria-label={name} key={key}>
      <span>{name}</span>
      <button type="button" aria-label={`${name}: ${t('less')}`} disabled={value <= from} onClick={() => go(-step)}>−</button>
      <output><bdi>{Math.round(shown * 10) / 10}{key === 'marginX' || key === 'marginY' ? t('mm') : ''}</bdi></output>
      <button type="button" aria-label={`${name}: ${t('plus')}`} disabled={value >= to} onClick={() => go(step)}>+</button>
    </div>;
  }

  const shown = written(later, 0) || written(later, 1) ? later : { ...EXAMPLES[0], look: later.look }, work = lists.kinds.find((k) => k.key === 'work')!.name[lang], choices = (list: Choice[]) => list.map((c) => ({ value: c.value, name: c.name[lang] }));
  const inside: Record<Group, () => ReactNode> = {
    template: () => <div className="tpls" role="group" aria-label={t('gTpl')}>{lists.templates.map((x) => (
      <button key={x.key} type="button" className="sheetb" aria-pressed={cv.look.template === x.key} onClick={() => change((look) => setTemplate(look, x.key))}><Small cv={shown} lang={lang} width={116} template={x.key} /><b>{x.name[lang]}</b></button>
    ))}</div>,
    font: () => <>
      <Seg name={t('gFont')} value={part} choices={[{ value: 'text', name: t('fText') }, { value: 'head', name: t('fHead') }]} onChange={setPart} />
      <div className="fonts" role="group" aria-label={t(part === 'text' ? 'fText' : 'fHead')}>
        {part === 'head' && <button type="button" aria-pressed={!v[fontKey]} onClick={() => choose('')}>{t('same')}</button>}
        {lists.fonts[lang].map((f) => <button key={f.key} type="button" aria-label={f.name + (f.like ? `, ${t('like')}${f.like}` : '')} aria-pressed={v[fontKey] === f.key} aria-busy={waiting === f.key || undefined} onClick={() => choose(f.key)}><FontName font={f} />{f.like && <small>{t('like')}{f.like}</small>}</button>)}
      </div>
    </>,
    size: () => <div className="steps">{lists.sizes.map(step)}</div>,
    colour: () => <div className="cols" role="group" aria-label={t('gCol')}>{lists.colours.map(({ colour, name }) => <button key={colour} type="button" aria-pressed={v.colour === colour} aria-label={name[lang]} title={name[lang]} onClick={() => set({ colour })}><i style={{ background: colour }} /></button>)}</div>,
    titles: () => <div className="heads" role="group" aria-label={t('gHead')}>{lists.titles.filter((c) => c.value !== 'margin' || v.columns === 1).map((c) => (
      <button key={c.value} type="button" aria-label={c.name[lang]} aria-pressed={v.titles === c.value} onClick={() => set({ titles: c.value as Values['titles'] })}><span className="demo" style={{ '--c': v.colour } as CSSProperties} aria-hidden="true"><Title name={work} v={{ ...v, titles: c.value as Values['titles'] }} side={false} demo /></span><small>{c.name[lang]}</small></button>
    ))}</div>,
    layout: () => <div className="lays">{lists.layout.filter((row) => !row.columns || v.columns === row.columns).map((row) => (
      <div key={row.key}><span aria-hidden="true">{row.name[lang]}</span><Seg name={row.name[lang]} value={v[row.key]} choices={choices(row.choices)} onChange={(value) => set({ [row.key]: value })} /></div>
    ))}</div>
  };
  const reset = Object.keys(cv.look.changes).length > 0 && <button type="button" className="alt wideb" onClick={() => change((look) => ({ ...look, changes: {} }))}>{t('reset')}</button>;

  if (wide) return <div className="list" ref={box}>{GROUPS.map(([key, name]) => <section key={key} className="card gr"><h2>{t(name)}</h2>{inside[key]()}</section>)}{reset}</div>;
  return <div className="dz" ref={box}>
    <div className="pills" role="group" aria-label={t('design')}>{GROUPS.map(([key, name]) => <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)}>{t(name)}</button>)}</div>
    <div className="grb" key={group}>{inside[group]()}{group !== 'template' && reset}</div>
  </div>;
}
