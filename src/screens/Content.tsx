/* The cards: personal details, and one card for each section. */
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { inSection, moved, put } from '../cv/change.ts';
import { showRange } from '../cv/dates.ts';
import { valuesOf } from '../cv/look.ts';
import { newItem, newSection } from '../cv/make.ts';
import { asText } from '../cv/rich.ts';
import { missing, tidy } from '../cv/rules.ts';
import { kindOf, sectionName } from '../cv/shows.ts';
import type { Item, Part, Section } from '../cv/types.ts';
import { lists, type Kind, type SectionKind } from '../lists/index.ts';
import { Icon } from '../page/icons.tsx';
import { fill, partsOf } from '../texts.ts';
import { Dialog, Grip, useApp } from './parts.tsx';

const Plus = ({ text }: { text: string }) => <span className="addt"><Icon name="plus" size={18} />{text}</span>;

/* place: where the list was scrolled to, and the card that gets the focus. show: opens a form */
export function Content({ place, show, add }: { place: RefObject<{ top: number; part?: Part }>; show: (part: Part) => void; add: () => void }): ReactNode {
  const { app, state, lang, t } = useApp(), cv = tidy(state.open!.now), { me } = cv, two = valuesOf(cv.look).columns === 2;
  const box = useRef<HTMLDivElement>(null), [menu, setMenu] = useState(''), [naming, setNaming] = useState('');
  const gaps = missing(cv, lang), move = (from: number, to: number) => app.change((now) => ({ ...now, sections: moved(now.sections, from, to) }), 'move');

  useLayoutEffect(() => {
    const { top, part } = place.current;
    box.current!.closest('.panel')!.scrollTop = top;
    if (!part) return;
    place.current.part = undefined;
    const find = (it: string) => box.current!.querySelector<HTMLElement>(`[data-row="${it}"]`), row = find(part) ?? find(`s:${part.split(':')[1]}`);      // an entry can be gone
    row?.scrollIntoView({ block: 'nearest' });
    row?.focus({ preventScroll: true });
  }, []);

  const flag = (part: Part, check: boolean) => (gaps.includes(part) ? <em>{t('none')}</em> : check && <em>{t('chk')}</em>);

  function newEntry(section: Section) {
    const item = newItem();
    app.change(inSection(section.id, (s) => ({ ...s, items: [...s.items, item] })));
    show(`i:${section.id}:${item.id}`);
  }

  function entry(item: Item, section: Section, kind: SectionKind) {
    const part: Part = `i:${section.id}:${item.id}`, [first, second] = [item.title[lang].trim(), item.second[lang].trim()], dates = kind.dates && showRange(item, kind.dates, lang, 'my');
    const rest = !first && !second && [item.city[lang], asText(item.text[lang]), item.link, item.phone, item.email].find((x) => x.trim());      // so that no row is empty
    return <button key={item.id} type="button" className={`row${item.hidden ? ' off' : ''}`} data-row={part} onClick={() => show(part)}>
      <span className="w">{(first || second) && <b>{first || second}</b>}{first && second && <span>{second}</span>}{rest && <span className="cut">{rest}</span>}{dates && <small>{dates}</small>}{item.hidden && <small>{t('hidden')}</small>}{flag(part, item.check[lang])}</span>
    </button>;
  }

  function inside(section: Section) {
    const kind = kindOf(section), part: Part = `s:${section.id}`, open = () => show(part), mark = flag(part, section.check[lang]);
    if (kind.form === 'text') {
      const text = asText(section.text[lang]);
      return <button type="button" className="row" data-row={part} onClick={open}><span className="w">{text ? <span className="cut">{text}</span> : <Plus text={t('write')} />}{mark}</span></button>;
    }
    if (kind.form === 'list') {
      const words = section.items.filter((x) => x.title[lang].trim());
      return <button type="button" className="row" data-row={part} onClick={open}><span className="w">{words.length ? <span className="chips">{words.map((x) => <bdi key={x.id}>{x.title[lang]}</bdi>)}</span> : null}{mark}{!words.length && <Plus text={kind.add![lang]} />}</span></button>;
    }
    return <>{section.items.map((x) => entry(x, section, kind))}<button type="button" className="row" data-row={part} onClick={() => newEntry(section)}><Plus text={kind.add![lang]} /></button></>;
  }

  function options(section: Section, n: number) {
    const set = (more: Partial<Section>) => app.change(inSection(section.id, (s) => ({ ...s, ...more })));
    return <div className="menu">
      <button type="button" disabled={!n} onClick={() => move(n, n - 1)}>{t('up')}</button>
      <button type="button" disabled={n === cv.sections.length - 1} onClick={() => move(n, n + 1)}>{t('down')}</button>
      <button type="button" onClick={() => { setNaming(section.id); setMenu(''); }}>{t('ren')}</button>
      {two && <button type="button" onClick={() => set({ side: !section.side })}>{t(section.side ? 'toMain' : 'toSide')}</button>}
      <button type="button" onClick={() => set({ hidden: !section.hidden })}>{t(section.hidden ? 'show' : 'hide')}</button>
      <button type="button" className="del" onClick={() => { app.change((now) => ({ ...now, sections: now.sections.filter((s) => s.id !== section.id) })); app.tell({ text: 'gone', undo: true }); }}>{t('del')}</button>
    </div>;
  }

  const contacts = [me.email, me.phone, me.city[lang]].filter((x) => x.trim());
  return <div className="list" ref={box}>
    {gaps.length > 0 && <div className="left"><span>{fill(t('gaps'), { parts: partsOf(gaps.length, lang) })}</span><button type="button" onClick={() => show(gaps[0])}>{t('next')}</button></div>}
    <button type="button" className="card mecard" data-row="me" onClick={() => show('me')}>
      {me.photo && <img src={me.photo} alt="" />}
      <span className="w"><b>{me.name[lang].trim() || t('me')}</b>{me.job[lang].trim() && <span>{me.job[lang]}</span>}{contacts.length > 0 && <small>{contacts.map((x, n) => <bdi key={n}>{x}</bdi>)}</small>}{flag('me', me.check[lang])}</span>
      <Icon name="pen" />
    </button>
    <div className="cards">{cv.sections.map((section, n) => {
      const name = sectionName(section, lang) || t('secName'), on = menu === section.id;
      return <section key={section.id} className={`card${section.hidden ? ' off' : ''}`} data-card="">
        <div className="ch">
          <Grip name={name} at={n} of={cv.sections.length} move={move} />
          {naming === section.id
            ? <input type="text" autoFocus aria-label={t('secName')} placeholder={kindOf(section).name[lang]} value={section.name[lang]} onChange={(e) => { const { value } = e.currentTarget; app.change(inSection(section.id, (s) => ({ ...s, name: put(s.name, lang, value) })), `name ${section.id} ${lang}`); }} onKeyDown={(e) => { if (e.key === 'Enter') setNaming(''); }} onBlur={() => setNaming('')} />
            : <h2>{name}{section.hidden && <small>{t('hidden')}</small>}</h2>}
          <button type="button" className="sq" aria-label={`${t('opt')}: ${name}`} aria-expanded={on} onClick={() => { setMenu(on ? '' : section.id); setNaming(''); }}><Icon name="dots" /></button>
        </div>
        {on && options(section, n)}
        <Fragment>{inside(section)}</Fragment>
      </section>;
    })}</div>
    <button type="button" className="go wideb" onClick={add}><Icon name="plus" size={20} />{t('addSec')}</button>
  </div>;
}

/* the sections that are not there yet, and one with a name of one's own */
export function AddSection({ close, show }: { close: () => void; show: (part: Part) => void }): ReactNode {
  const { app, state, lang, t } = useApp(), there = state.open!.now.sections.map((s) => s.kind);
  function choose(kind: SectionKind) {
    const item = newItem(), section = newSection(kind.key as Kind, kind.form ? {} : { items: [item] });
    app.change((now) => ({ ...now, sections: [...now.sections, section] }));
    show(kind.form ? `s:${section.id}` : `i:${section.id}:${item.id}`);
  }
  return <Dialog title={t('addSec')} close={close}>
    <div className="kinds">{lists.kinds.filter((k) => k.key === 'own' || !there.includes(k.key as Kind)).map((k) => <button key={k.key} type="button" onClick={() => choose(k)}><Icon name="plus" size={18} />{k.name[lang]}</button>)}</div>
  </Dialog>;
}
