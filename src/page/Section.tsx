import { Fragment, type ReactNode } from 'react';
import { showRange } from '../cv/dates.ts';
import { asText } from '../cv/rich.ts';
import { itemShows, kindOf, sectionName, sectionShows } from '../cv/shows.ts';
import type { Block, Item, Lang, Part, Rich, Section as CvSection } from '../cv/types.ts';
import type { SectionKind, Values } from '../lists/index.ts';
import { mailTo, webTo } from './links.ts';

type Draw = { lang: Lang; v: Values; side: boolean; open?: Part | null };

const comma = (lang: Lang) => (lang ? ', ' : '، ');
const lit = (part: Part, open: Part | null | undefined) => (part === open ? 'on' : undefined);

/* The lines beside a title are elements of their own, so that the PDF part finds them. demo: in a button of the Design tab */
export function Title({ name, v, side, demo }: { name: string; v: Values; side: boolean; demo?: true }): ReactNode {
  const form = side && v.titles === 'margin' ? 'plain' : v.titles, Tag = demo ? 'span' : 'h2';
  return <Tag className={`t-${form}`}>{form === 'mid' && <i className="rule" />}<span>{name}</span>{form === 'mid' && <i className="rule" />}{form === 'short' && <i className="bar" />}</Tag>;
}

const spans = (block: Block) => block.spans.map((s, i) => {
  const text = s.italic ? <i>{s.text}</i> : s.text;
  return s.bold ? <b key={i}>{text}</b> : <Fragment key={i}>{text}</Fragment>;
});

function Text({ rich }: { rich: Rich }): ReactNode {
  const groups: Rich[] = [];                 // the bullets that follow each other are one list
  for (const block of rich) { const last = groups.at(-1); if (block.bullet && last?.[0].bullet) last.push(block); else groups.push([block]); }
  return groups.map((group, n) => (group[0].bullet
    ? <ul key={n}>{group.map((b, i) => <li key={i} data-piece={i && i === group.length - 1 ? 'glue' : ''}><i className="dot"><i /></i>{spans(b)}</li>)}</ul>
    : <p key={n} data-piece="lines">{spans(group[0])}</p>));
}

function List({ section, kind, lang, v, side }: Draw & { section: CvSection; kind: SectionKind }): ReactNode {
  const items = section.items.filter((x) => !x.hidden && itemShows(x, kind, lang)).map((x) => ({ id: x.id, name: x.title[lang].trim(), level: section.levels ? kind.levels?.[x.level]?.[lang] : undefined }));
  if (v.skills === 'line' && !side) return <p className="ln">{items.map((x, i) => <span key={x.id}>{i > 0 && comma(lang)}<bdi>{x.name}{x.level && ` (${x.level})`}</bdi></span>)}</p>;
  if (v.skills === 'tags') return <div className="tags">{items.map((x) => <span key={x.id}><bdi>{x.name}</bdi>{x.level && <small>{x.level}</small>}</span>)}</div>;
  return <ul className={side ? 'ls one' : 'ls'}>{items.map((x) => <li key={x.id}><bdi>{x.name}</bdi>{x.level && <small>{x.level}</small>}</li>)}</ul>;
}

/* each date stays on one line, and the two may stand under each other */
const Dates = ({ range }: { range: string }) => range.split(' – ').map((x, i, all) => <span key={i}>{i > 0 && ' '}<span className="date">{x}{i < all.length - 1 && ' –'}</span></span>);

function EntryTop({ item, kind, lang, v, side }: Draw & { item: Item; kind: SectionKind }): ReactNode {
  const title = item.title[lang].trim(), second = [item.second, item.city].map((w) => w[lang].trim()).filter(Boolean).join(comma(lang));
  const range = kind.dates ? showRange(item, kind.dates, lang, v.dateForm) : '', at = side ? 'below' : v.dateAt, facts = [{ text: item.phone.trim() }, { text: item.email.trim(), to: mailTo(item.email.trim()) }, { text: item.link.trim(), to: webTo(item.link.trim()) }].filter((x) => x.text);
  return <>
    {at === 'start' && <div className="d own">{range ? <Dates range={range} /> : '\u00a0'}</div>}
    <div className="r"><b>{title || second}</b>{at === 'end' && range && <span className="d">{range}</span>}</div>
    {title && second && <div className="b">{second}</div>}
    {at === 'below' && range && <div className="d">{range}</div>}
    {facts.length > 0 && <div className="fx">{facts.map((x, i) => <bdi key={i} dir="ltr" data-to={x.to}>{x.text}</bdi>)}</div>}
  </>;
}

export function Section({ section, ghost, ...draw }: Draw & { section: CvSection; ghost: boolean }): ReactNode {
  const { lang, v, side, open } = draw, kind = kindOf(section), name = sectionName(section, lang), title = name && <Title name={name} v={v} side={side} />, part: Part = `s:${section.id}`;
  if (!sectionShows(section, lang)) return ghost && <section className="ghost"><div className="keep" data-piece="">{title}<i /><i /><i /></div></section>;

  if (kind.form === 'text') {
    const text = <div className={`x ${lit(part, open) ?? ''}`} data-part={part}><Text rich={section.text[lang]} /></div>;
    return asText(section.text[lang]).length < 700
      ? <section><div className="keep" data-piece="">{title}{text}</div></section>
      : <section>{title && <div className="keep solo" data-piece="tied">{title}</div>}{text}</section>;
  }
  if (kind.form === 'list') return <section><div className="keep" data-piece="">{title}<div className={lit(part, open)} data-part={part}><List section={section} kind={kind} {...draw} /></div></div></section>;

  const items = section.items.filter((x) => !x.hidden && itemShows(x, kind, lang));
  return <section>{items.map((item, n) => {
    const go: Part = `i:${section.id}:${item.id}`, on = lit(go, open) ?? '', body = asText(item.text[lang]) ? <div className="x"><Text rich={item.text[lang]} /></div> : null;
    const top = <EntryTop item={item} kind={kind} {...draw} />, tie = body ? 'tied' : '';
    return n
      ? <div key={item.id} className={`en next ${on}`} data-part={go}><div className="eh" data-piece={tie}>{top}</div>{body}</div>
      : <div key={item.id}><div className="keep" data-piece={tie}>{title}<div className={`en ${on}`} data-part={go}><div className="eh">{top}</div></div></div>{body && <div className={`en ${on}`} data-part={go}>{body}</div>}</div>;
  })}</section>;
}
