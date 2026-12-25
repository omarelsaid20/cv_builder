import type { CSSProperties, ReactNode } from 'react';
import { showDate } from '../cv/dates.ts';
import type { Lang, Me } from '../cv/types.ts';
import { lists, type Values } from '../lists/index.ts';
import { TEXTS } from '../texts.ts';
import { Icon, type IconName } from './icons.tsx';
import { mailTo, webTo } from './links.ts';

export function Contacts({ me, lang, v, column }: { me: Me; lang: Lang; v: Values; column: boolean }): ReactNode {
  const all: { icon?: IconName; label?: string; text: string; ltr?: boolean; to?: string }[] = [{ icon: 'mail', text: me.email, ltr: true, to: mailTo(me.email.trim()) }, { icon: 'phone', text: me.phone, ltr: true }, { icon: 'city', text: me.city[lang] }];
  for (const d of me.details) {
    const kind = lists.details.find((k) => k.key === d.kind)!, link = kind.ltr && !kind.label;
    all.push({ icon: link ? 'link' : undefined, to: link ? webTo(d.fact.trim()) : undefined, label: kind.label && kind.name[lang], text: kind.words ? d.words[lang] : kind.date ? showDate(d.fact, lang, 'my') : d.fact, ltr: kind.ltr });
  }
  const shown = all.filter((x) => x.text.trim());
  return shown.length > 0 && <div className={column ? 'ct col' : 'ct'}>{shown.map((x, i) => (
    <span key={i}>{v.icons > 0 && x.icon && <Icon name={x.icon} size={13} stroke={2.2} />}<span>{x.label && `${x.label}: `}<bdi dir={x.ltr ? 'ltr' : undefined} data-to={x.to}>{x.text.trim()}</bdi></span></span>
  ))}</div>;
}

export const Photo = ({ me, v }: { me: Me; v: Values }): ReactNode => v.photo !== 'none' && me.photo && <img className={`ph ${v.photo}`} src={me.photo} alt="" />;

/* whole: photo and contacts stand here too, not in the side column. ghost: grey words where the name is missing */
export function Head({ me, lang, v, whole, ghost, empty, open, style }: { me: Me; lang: Lang; v: Values; whole: boolean; ghost: boolean; empty: boolean; open: boolean; style: CSSProperties }): ReactNode {
  const name = me.name[lang].trim(), job = me.job[lang].trim(), split = v.head === 'split', contacts = whole && <Contacts me={me} lang={lang} v={v} column={split} />;
  return (
    <header className={`hd hd-${v.head}${open ? ' on' : ''}`} data-part="me" style={style}>
      {whole && <Photo me={me} v={v} />}
      <div className="tx">
        {name ? <h1>{name}</h1> : ghost && <h1 className="no">{TEXTS.name[lang]}</h1>}
        {job ? <p className="job">{job}</p> : ghost && empty && <p className="job no">{TEXTS.job[lang]}</p>}
        {!split && contacts}
      </div>
      {split && contacts}
    </header>
  );
}
