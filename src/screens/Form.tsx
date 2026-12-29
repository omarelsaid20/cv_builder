/* The form of one part: personal details, one entry, or a section. Everything is saved while it is typed. */
import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';
import { inItem, inSection, moved, put } from '../cv/change.ts';
import { newId, newItem } from '../cv/make.ts';
import { confirm, digits, mark, setListWord } from '../cv/rules.ts';
import { kindOf, sectionName } from '../cv/shows.ts';
import type { Detail, Item, Me, Part, Section } from '../cv/types.ts';
import { lists, type DetailKey } from '../lists/index.ts';
import { Icon } from '../page/icons.tsx';
import { Grip, useApp, useWide } from './parts.tsx';
import { photoFrom } from './photo.ts';
import { RichField } from './RichField.tsx';

type FieldProps = { label: string; value: string; onChange: (value: string) => void; shared?: boolean; mode?: 'email' | 'tel' | 'url'; auto?: string; date?: boolean; quiet?: true; focus?: boolean };

/* shared: the same in both languages, from left to right. Digits of Arabic keyboards become 0 to 9, and the cursor stays. quiet: only screen readers get the label. focus: when it is new */
function Field({ label, value, onChange, shared, mode, auto = 'off', date, quiet, focus }: FieldProps): ReactNode {
  return <label className={`f${quiet ? ' quiet' : ''}`}><span>{label}</span><input type={date ? 'date' : 'text'} max={date ? '9999-12-31' : undefined} value={value} dir={shared ? 'ltr' : undefined} inputMode={mode} autoComplete={auto} autoFocus={focus} onChange={(e) => {
    const box = e.currentTarget, text = shared ? digits(box.value) : box.value, at = box.selectionStart;
    if (text !== box.value) { box.value = text; box.setSelectionRange(at, at); }
    onChange(text);
  }} /></label>;
}

const YEARS = Array.from({ length: new Date().getFullYear() + 6 - 1949 }, (_, n) => String(new Date().getFullYear() + 6 - n));

/* a month and a year. A month without a year waits here, and is not in the CV */
function When({ label, value, off, onChange }: { label: string; value: string; off?: boolean; onChange: (value: string) => void }): ReactNode {
  const { lang, t } = useApp(), [year = '', month = ''] = value.split('-'), [waiting, setWaiting] = useState('');
  function set(year: string, month: string) { setWaiting(year ? '' : month); onChange(year && month ? `${year}-${month}` : year); }
  const shown = year ? month : waiting;
  return <fieldset className="f when" disabled={off}><legend>{label}</legend>
    <select aria-label={`${label} ${t('month')}`} value={shown} onChange={(e) => set(year, e.currentTarget.value)}><option value="">{t('month')}</option>{lists.months[lang].map((name, n) => <option key={n} value={String(n + 1).padStart(2, '0')}>{name}</option>)}</select>
    <select aria-label={`${label} ${t('year')}`} value={year} onChange={(e) => set(e.currentTarget.value, shown)}><option value="">{t('year')}</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
  </fieldset>;
}

const Tick = ({ label, on, set, line }: { label: string; on: boolean; set: (on: boolean) => void; line?: true }) => <label className={`tick${line ? ' lvs' : ''}`}><input type="checkbox" checked={on} onChange={(e) => set(e.currentTarget.checked)} /><span>{label}</span></label>;
const Ask = ({ yes }: { yes: () => void }) => { const { t } = useApp(); return <div className="ask"><p>{t('chkQ')}</p><button type="button" onClick={yes}>{t('chkY')}</button></div>; };

function PhotoField({ me, set }: { me: Me; set: (more: Partial<Me>) => void }): ReactNode {
  const { t } = useApp(), [bad, setBad] = useState(false);
  async function choose(e: ChangeEvent<HTMLInputElement>) {
    const box = e.currentTarget, file = box.files?.[0];
    if (!file) return;
    try { set({ photo: await photoFrom(file) }); setBad(false); } catch { setBad(true); }
    box.value = '';                          // the same file can be chosen again
  }
  return <>
    <div className="photo">
      {me.photo && <img src={me.photo} alt={t('photo')} />}
      <label className="alt choose">{t(me.photo ? 'phNew' : 'phAdd')}<input type="file" accept="image/*" onChange={choose} /></label>
      {me.photo && <button type="button" className="link" onClick={() => set({ photo: '' })}>{t('phOff')}</button>}
    </div>
    {bad && <p className="err" role="alert">{t('phBad')}</p>}
  </>;
}

/* start: the part as it was when its form opened in this language */
function MeForm({ me, start }: { me: Me; start: Me }): ReactNode {
  const { app, lang, t } = useApp(), [fresh, setFresh] = useState('');
  const change = (make: (now: Me) => Me, tag?: string) => app.change((cv) => ({ ...cv, me: make(cv.me) }), tag && `me ${tag}`), set = (more: Partial<Me>, tag?: string) => change((now) => ({ ...now, ...more }), tag);
  const words = (key: 'name' | 'job' | 'city') => ({ label: t(key), value: me[key][lang], onChange: (value: string) => change((now) => mark({ ...now, [key]: put(now[key], lang, value) }, start, lang), `${key} ${lang}`) });
  const inDetail = (id: string, more: (d: Detail) => Partial<Detail>) => (now: Me): Me => ({ ...now, details: now.details.map((d) => (d.id === id ? { ...d, ...more(d) } : d)) });

  function detail(d: Detail) {
    const kind = lists.details.find((k) => k.key === d.kind)!, name = kind.name[lang];
    const type = (value: string) => change((now) => (kind.words ? mark(inDetail(d.id, (x) => ({ words: put(x.words, lang, value) }))(now), start, lang) : inDetail(d.id, () => ({ fact: value }))(now)), `${d.id} ${kind.words ? lang : ''}`);
    function drop() {
      change((now) => ({ ...now, details: now.details.filter((x) => x.id !== d.id) }));
      if ((d.fact + d.words.join('')).trim()) app.tell({ text: 'gone', undo: true });
    }
    return <div className="with" key={d.id}><Field label={name} value={kind.words ? d.words[lang] : d.fact} onChange={type} shared={kind.ltr} date={kind.date} focus={d.id === fresh} /><button type="button" className="sq" aria-label={`${t('del')}: ${name}`} onClick={drop}><Icon name="close" /></button></div>;
  }
  function add(kind: DetailKey) {
    const id = newId();
    change((now) => ({ ...now, details: [...now.details, { id, kind, fact: '', words: ['', ''] }] }));
    setFresh(id);
  }
  const free = lists.details.filter((k) => k.key === 'web' || k.key === 'other' || !me.details.some((d) => d.kind === k.key));      // these two can be there more than once
  return <>
    {me.check[lang] && <Ask yes={() => change((now) => confirm(now, lang))} />}
    <PhotoField me={me} set={set} />
    <Field {...words('name')} auto="name" />
    <Field {...words('job')} />
    <Field label={t('mail')} value={me.email} onChange={(email) => set({ email }, 'email')} shared mode="email" auto="email" />
    <Field label={t('tel')} value={me.phone} onChange={(phone) => set({ phone }, 'phone')} shared mode="tel" auto="tel" />
    <Field {...words('city')} />
    {me.details.map(detail)}
    <fieldset className="moreb"><legend>{t('more')}</legend>{free.map((k) => <button key={k.key} type="button" onClick={() => add(k.key as DetailKey)}><Icon name="plus" size={16} />{k.name[lang]}</button>)}</fieldset>
  </>;
}

function TextForm({ section, start }: { section: Section; start: Section }): ReactNode {
  const { app, lang } = useApp(), change = (make: (now: Section) => Section, tag?: string) => app.change(inSection(section.id, make), tag);
  return <>
    {section.check[lang] && <Ask yes={() => change((now) => confirm(now, lang))} />}
    <RichField label={sectionName(section, lang)} quiet value={section.text[lang]} bullets={false} italic={lang === 1} onChange={(value) => change((now) => mark({ ...now, text: put(now.text, lang, value) }, start, lang), `${section.id} text ${lang}`)} />
  </>;
}

/* skills, languages, interests: one word on each line */
function ListForm({ section, start }: { section: Section; start: Section }): ReactNode {
  const { app, lang, t } = useApp(), kind = kindOf(section), box = useRef<HTMLDivElement>(null), [fresh, setFresh] = useState(''), { items } = section;
  const change = (make: (now: Section) => Section, tag?: string) => app.change(inSection(section.id, make), tag && `${section.id} ${tag}`), write = (item: Item) => item.title.some((x) => x.trim());
  function add() {
    const item = newItem();
    change((now) => ({ ...now, items: [...now.items, item] }));
    setFresh(item.id);
  }
  useEffect(() => { if (!items.length) add(); }, []);

  /* Enter goes to the next word, and after the last one to a new one */
  function enter(e: KeyboardEvent, n: number) {
    if (e.key !== 'Enter' || (e.target as HTMLElement).tagName !== 'INPUT') return;
    e.preventDefault();
    if (n < items.length - 1) box.current!.querySelectorAll<HTMLElement>('.li input')[n + 1].focus();
    else if (write(items[n])) add();
  }

  function line(item: Item, n: number) {
    const label = `${kind.first![lang]} ${n + 1}`, word = item.title[lang].trim();
    function drop() {
      change((now) => ({ ...now, items: now.items.filter((x) => x.id !== item.id) }));
      if (write(item)) app.tell({ text: 'gone', undo: true });
    }
    return <div className="li" key={item.id} data-card="" onKeyDown={(e) => enter(e, n)}>
      <Grip name={label} at={n} of={items.length} move={(from, to) => change((now) => ({ ...now, items: moved(now.items, from, to) }), 'move')} />
      <div className="lw">
        <Field label={label} quiet value={item.title[lang]} focus={item.id === fresh} onChange={(value) => change((now) => mark({ ...now, items: now.items.map((x) => (x.id === item.id ? setListWord(x, lang, value, start.items.find((s) => s.id === x.id)) : x)) }, start, lang), `${item.id} ${lang}`)} />
        {kind.levels && section.levels && <select aria-label={`${t('lv')}: ${label}`} value={item.level} onChange={(e) => { const level = Number(e.currentTarget.value); app.change(inItem(section.id, item.id, (x) => ({ ...x, level }))); }}><option value={-1}>{t('lvNo')}</option>{kind.levels.map((name, i) => <option key={i} value={i}>{name[lang]}</option>)}</select>}
        {!word && write(item) && <em>{t('none')}</em>}
      </div>
      <button type="button" className="sq" aria-label={`${t('del')}: ${word || label}`} onClick={drop}><Icon name="close" /></button>
    </div>;
  }
  return <div ref={box}>
    {section.check[lang] && <Ask yes={() => change((now) => confirm(now, lang))} />}
    {kind.levels && <Tick label={t('lvOn')} line on={section.levels} set={(levels) => change((now) => ({ ...now, levels }))} />}
    <div>{items.map(line)}</div>
    <button type="button" className="alt wideb" onClick={add}><Icon name="plus" size={18} />{kind.add![lang]}</button>
  </div>;
}

function EntryForm({ section, item, start }: { section: Section; item: Item; start: Item }): ReactNode {
  const { app, lang, t } = useApp(), kind = kindOf(section), at = section.items.indexOf(item);
  const change = (make: (now: Item) => Item, tag?: string) => app.change(inItem(section.id, item.id, make), tag && `${item.id} ${tag}`), set = (more: Partial<Item>, tag?: string) => change((now) => ({ ...now, ...more }), tag);
  const words = (key: 'title' | 'second' | 'city', label: string) => ({ label, value: item[key][lang], onChange: (value: string) => change((now) => mark({ ...now, [key]: put(now[key], lang, value) }, start, lang), `${key} ${lang}`) });
  const move = (to: number) => app.change(inSection(section.id, (s) => ({ ...s, items: moved(s.items, at, to) })));
  function drop() {
    app.change(inSection(section.id, (s) => ({ ...s, items: s.items.filter((x) => x.id !== item.id) })));
    app.tell({ text: 'gone', undo: true });
  }
  return <>
    {item.check[lang] && <Ask yes={() => change((now) => confirm(now, lang))} />}
    {section.kind === 'own' && <Field label={t('secName')} value={section.name[lang]} focus={!section.name.some(Boolean)} onChange={(value) => app.change(inSection(section.id, (s) => ({ ...s, name: put(s.name, lang, value) })), `name ${section.id} ${lang}`)} />}
    <Field {...words('title', kind.first![lang])} />
    <Field {...words('second', kind.second![lang])} />
    {kind.city && <Field {...words('city', t('city'))} />}
    {kind.contact && <><Field label={t('tel')} value={item.phone} onChange={(phone) => set({ phone }, 'phone')} shared mode="tel" /><Field label={t('mail')} value={item.email} onChange={(email) => set({ email }, 'email')} shared mode="email" /></>}
    {kind.dates && <div className="dates">
      <When label={t(kind.dates === 2 ? 'from' : 'when')} value={item.from} onChange={(from) => set({ from })} />
      {kind.dates === 2 && <><When label={t('to')} value={item.now ? '' : item.to} off={item.now} onChange={(to) => set({ to })} /><Tick label={t('now')} on={item.now} set={(now) => set({ now })} /></>}
    </div>}
    {kind.link && <Field label={t('link')} value={item.link} onChange={(link) => set({ link }, 'link')} shared mode="url" />}
    {kind.details && <RichField label={t('txt')} value={item.text[lang]} bullets={kind.details === 'bullets'} italic={lang === 1} onChange={(value) => change((now) => mark({ ...now, text: put(now.text, lang, value) }, start, lang), `text ${lang}`)} />}
    <div className="menu">
      <button type="button" disabled={!at} onClick={() => move(at - 1)}>{t('up')}</button>
      <button type="button" disabled={at === section.items.length - 1} onClick={() => move(at + 1)}>{t('down')}</button>
      <button type="button" onClick={() => set({ hidden: !item.hidden })}>{t(item.hidden ? 'show' : 'hide')}</button>
      <button type="button" className="del" onClick={drop}>{t('del')}</button>
    </div>
  </>;
}

export function Form({ part, close }: { part: Part; close: () => void }): ReactNode {
  const { state, lang, t } = useApp(), wide = useWide(), title = useRef<HTMLHeadingElement>(null), { now: cv, turn } = state.open!;
  const [, sectionId, itemId] = part.split(':'), section = cv.sections.find((s) => s.id === sectionId), item = section?.items.find((x) => x.id === itemId);
  const here = part === 'me' ? cv.me : itemId ? item : section, [start] = useState(here), lost = !here;

  /* a form without its part closes by itself */
  useEffect(() => { if (lost) close(); }, [lost]);
  useEffect(() => { const at = document.activeElement; if (!at || at === document.body) title.current?.focus({ preventScroll: true }); }, []);
  if (!here || !start) return null;

  /* Enter goes to the next field */
  function enter(e: KeyboardEvent<HTMLElement>) {
    const at = e.target as HTMLElement;
    if (e.key !== 'Enter' || at.tagName !== 'INPUT' || e.defaultPrevented) return;
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>('input:not([type=file]),select,.ed')], next = all[all.indexOf(at) + 1];
    if (next) next.focus(); else at.blur();
  }
  const inside = 'details' in here ? <MeForm me={here} start={start as Me} /> : !('items' in here) ? <EntryForm section={section!} item={here} start={start as Item} />
    : kindOf(here).form === 'text' ? <TextForm section={here} start={start as Section} /> : <ListForm section={here} start={start as Section} />;
  return <div className="fm" onKeyDown={enter}>
    <div className="fh"><button type="button" className="sq" aria-label={t('back')} onClick={close}><Icon name="back" /></button><h2 ref={title} tabIndex={-1}>{part === 'me' ? t('me') : sectionName(section!, lang) || t('secName')}</h2></div>
    <div className="box" key={turn}>{inside}</div>
    {wide && <button type="button" className="go wideb" onClick={close}>{t('done')}</button>}
  </div>;
}
