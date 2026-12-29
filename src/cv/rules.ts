/* The rules for a CV in two languages. The numbers are in docs/ui-ux/02-design.md, "Exact rules". */
import type { Values } from '../lists/index.ts';
import { put } from './change.ts';
import { asText } from './rich.ts';
import { itemShows, kindOf, sectionShows } from './shows.ts';
import type { Both, Cv, Item, Lang, Look, Me, Part, Section } from './types.ts';

const other = (lang: Lang): Lang => (lang ? 0 : 1);

/* the words of a part in one language, by the place where they stand */
function wordsOf(part: Me | Section | Item, lang: Lang): Map<string, string> {
  const words = 'details' in part ? { name: part.name[lang], job: part.job[lang], city: part.city[lang], ...Object.fromEntries(part.details.map((d) => [d.id, d.words[lang]])) }
    : 'items' in part ? { text: asText(part.text[lang]), ...Object.fromEntries(part.items.map((x) => [x.id, x.title[lang]])) }
    : { title: part.title[lang], second: part.second[lang], city: part.city[lang], text: asText(part.text[lang]) };
  return new Map(Object.entries(words).map(([place, text]) => [place, text.replace(/\s+/g, ' ').trim()]));
}

/* After words of `lang` changed. start: the same part when its form opened. The mark on this language goes off. The other language gets one
   when words that stood there at the start are different now. The answer to a mark makes no new one, and a word that both languages share does not count. */
export function mark<P extends Me | Section | Item>(now: P, start: P, lang: Lang): P {
  const shared = new Set('items' in now ? now.items.filter((x) => x.title[0] === x.title[1]).map((x) => x.id) : []);
  const here = wordsOf(now, lang), there = [...wordsOf(now, other(lang))].some(([place, text]) => text && !shared.has(place));
  const moved = [...wordsOf(start, lang)].some(([place, text]) => text && here.has(place) && here.get(place) !== text && !shared.has(place));
  const check = put(start.check, lang, false);
  return { ...now, check: !start.check[lang] && there && moved ? put(check, other(lang), true) : check };
}

/* "Yes, it is right" */
export const confirm = <P extends { check: Both<boolean> }>(part: P, lang: Lang): P => ({ ...part, check: put(part.check, lang, false) });

const latin = (text: string): string => (/[A-Za-z]/.test(text) && !/[\u0600-\u06ff]/.test(text) ? text : '');

/* One skill, language or interest. start: the same one when the form opened. A word in English letters on the Arabic screen goes into the English CV too, until another word is written there.
   The English word stays when the Arabic one gets Arabic letters. When the Arabic one is empty, the English one is again as it was at the start. */
export function setListWord(item: Item, lang: Lang, value: string, start?: Item): Item {
  const [ar, en] = item.title;
  if (lang) return { ...item, title: [ar, value] };
  return { ...item, title: [value, en !== latin(ar) ? en : latin(value) || (value.trim() ? en : start?.title[1] ?? '')] };
}

/* the parts with words in the other language and none in this one, in the order of the screen */
export function missing(cv: Cv, lang: Lang): Part[] {
  const from = other(lang), out: Part[] = [], gap = (words: Both) => !!words[from].trim() && !words[lang].trim(), { me } = cv;
  if ([me.name, me.job, me.city, ...me.details.map((d) => d.words)].some(gap)) out.push('me');
  for (const s of cv.sections) if (!s.hidden) {
    const kind = kindOf(s), items = s.items.filter((x) => !x.hidden);
    if (kind.form === 'text') { if (sectionShows(s, from) && !sectionShows(s, lang)) out.push(`s:${s.id}`); }
    else if (kind.form === 'list') { if (items.some((x) => gap(x.title))) out.push(`s:${s.id}`); }
    else {
      const nameless = s.kind === 'own' && gap(s.name);      // its name is written in the form of its first entry
      items.forEach((x, n) => { if ((nameless && !n) || (itemShows(x, kind, from) && !itemShows(x, kind, lang))) out.push(`i:${s.id}:${x.id}`); });
    }
  }
  return out;
}

/* Is this language on the CV at all? A word like AutoCAD that came from the Arabic list is not enough for an English CV. */
export function written(cv: Cv, lang: Lang): boolean {
  return !!(cv.me.name[lang].trim() || cv.me.job[lang].trim()) || cv.sections.some((s) => !s.hidden && (kindOf(s).form === 'list'
    ? s.items.some((x) => !x.hidden && x.title[lang].trim() && (!lang || x.title[1] !== x.title[0]))
    : sectionShows(s, lang)));
}

const KEEP: (keyof Values)[] = ['fontAr', 'fontEn', 'headFontAr', 'headFontEn', 'text', 'titlePlus', 'namePlus', 'line', 'gap', 'marginX', 'marginY', 'colour', 'dateForm', 'photo'];

export function setTemplate(look: Look, key: string): Look {
  return { template: key, changes: Object.fromEntries(Object.entries(look.changes).filter(([k]) => KEEP.includes(k as keyof Values))) };
}

const empty = (x: Item): boolean => ![0, 1].some((lang) => [...wordsOf(x, lang as Lang).values()].some(Boolean)) && (['from', 'to', 'link', 'phone', 'email'] as const).every((k) => !x[k].trim());

/* Takes out empty entries, but not in the section whose form is open. The same object when there are none. */
export function tidy(cv: Cv, open?: Part): Cv {
  const at = open?.split(':')[1];
  if (!cv.sections.some((s) => s.id !== at && s.items.some(empty))) return cv;
  return { ...cv, sections: cv.sections.map((s) => (s.id !== at && s.items.some(empty) ? { ...s, items: s.items.filter((x) => !empty(x)) } : s)) };
}

/* the digits of Arabic and Persian keyboards */
export const digits = (text: string): string => text.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15));
