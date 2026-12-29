/* The form of one part: personal details, one entry, or a section. Everything is saved while it is typed. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { inItem, put } from '../cv/change.ts';
import { confirm, digits, mark } from '../cv/rules.ts';
import { kindOf, sectionName } from '../cv/shows.ts';
import type { Item, Me, Part, Section } from '../cv/types.ts';
import { Icon } from '../page/icons.tsx';
import { useApp, useWide } from './parts.tsx';

type FieldProps = { label: string; value: string; onChange: (value: string) => void; shared?: true; mode?: 'email' | 'tel' | 'url'; auto?: string };

/* shared: the same in both languages, from left to right. Digits of Arabic keyboards become 0 to 9, and the cursor stays */
function Field({ label, value, onChange, shared, mode, auto = 'off' }: FieldProps): ReactNode {
  return <label className="f"><span>{label}</span><input type="text" value={value} dir={shared && 'ltr'} inputMode={mode} autoComplete={auto} onChange={(e) => {
    const box = e.currentTarget, text = shared ? digits(box.value) : box.value, at = box.selectionStart;
    if (text !== box.value) { box.value = text; box.setSelectionRange(at, at); }
    onChange(text);
  }} /></label>;
}

const Ask = ({ yes }: { yes: () => void }) => { const { t } = useApp(); return <div className="ask"><p>{t('chkQ')}</p><button type="button" onClick={yes}>{t('chkY')}</button></div>; };

/* start: the part as it was when its form opened in this language */
function MeForm({ me, start }: { me: Me; start: Me }): ReactNode {
  const { app, lang, t } = useApp();
  const set = (more: Partial<Me>, tag?: string) => app.change((cv) => ({ ...cv, me: { ...cv.me, ...more } }), tag && `me ${tag}`);
  const words = (key: 'name' | 'job' | 'city') => ({ label: t(key), value: me[key][lang], onChange: (value: string) => app.change((cv) => ({ ...cv, me: mark({ ...cv.me, [key]: put(cv.me[key], lang, value) }, start, lang) }), `me ${key} ${lang}`) });
  return <>
    {me.check[lang] && <Ask yes={() => app.change((cv) => ({ ...cv, me: confirm(cv.me, lang) }))} />}
    <Field {...words('name')} auto="name" />
    <Field {...words('job')} />
    <Field label={t('mail')} value={me.email} onChange={(email) => set({ email }, 'email')} shared mode="email" auto="email" />
    <Field label={t('tel')} value={me.phone} onChange={(phone) => set({ phone }, 'phone')} shared mode="tel" auto="tel" />
    <Field {...words('city')} />
  </>;
}

function EntryForm({ section, item, start }: { section: Section; item: Item; start: Item }): ReactNode {
  const { app, lang, t } = useApp(), kind = kindOf(section);
  const change = (make: (now: Item) => Item, tag?: string) => app.change(inItem(section.id, item.id, make), tag && `${item.id} ${tag}`);
  const words = (key: 'title' | 'second' | 'city', label: string) => ({ label, value: item[key][lang], onChange: (value: string) => change((now) => mark({ ...now, [key]: put(now[key], lang, value) }, start, lang), `${key} ${lang}`) });
  return <>
    {item.check[lang] && <Ask yes={() => change((now) => confirm(now, lang))} />}
    <Field {...words('title', kind.first![lang])} />
    <Field {...words('second', kind.second![lang])} />
    {kind.city && <Field {...words('city', t('city'))} />}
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
  const inside = 'details' in here ? <MeForm me={here} start={start as Me} /> : 'items' in here ? null : <EntryForm section={section!} item={here} start={start as Item} />;
  return <div className="fm" onKeyDown={enter}>
    <div className="fh"><button type="button" className="sq" aria-label={t('back')} onClick={close}><Icon name="back" /></button><h2 ref={title} tabIndex={-1}>{part === 'me' ? t('me') : sectionName(section!, lang) || t('secName')}</h2></div>
    <div className="box" key={turn}>{inside}</div>
    {wide && <button type="button" className="go wideb" onClick={close}>{t('done')}</button>}
  </div>;
}
