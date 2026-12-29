/* The file that a person keeps: one CV with both languages, the photo and the look. */
import { wrongValue } from '../lists/check.ts';
import { lists, type DetailKey, type Kind } from '../lists/index.ts';
import { copyCv, newItem, newSection } from './make.ts';
import type { Block, Both, Cv, Detail, Item, Look, Me, Rich, Section, Span } from './types.ts';

const VERSION = 1;

export const toFile = (cv: Cv): string => JSON.stringify({ app: 'cv', version: VERSION, cv });

/* Nothing is taken over as it is: a new CV is built field by field, and the first wrong field stops it. But a wrong date, level or photo is only left out, because the words matter more. */
type Any = Record<string, unknown>;
function must(ok: boolean): asserts ok { if (!ok) throw new Error('not a saved CV'); }

const object = (x: unknown): Any => { must(!!x && typeof x === 'object' && !Array.isArray(x)); return x as Any; };
const list = (x: unknown): unknown[] => { must(Array.isArray(x)); return x; };
const text = (x: unknown): string => { must(typeof x === 'string'); return x; };
const yes = (x: unknown): boolean => { must(typeof x === 'boolean'); return x; };
const both = <T>(x: unknown, one: (x: unknown) => T): Both<T> => { const all = list(x); must(all.length === 2); return [one(all[0]), one(all[1])]; };
const like = (form: RegExp) => (x: unknown): string => (typeof x === 'string' && form.test(x) ? x : '');

const date = like(/^(\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?)?$/), photo = like(/^(data:image\/jpeg;base64,[A-Za-z0-9+/]+=*)?$/);
const level = (x: unknown): number => (Number.isInteger(x) && (x as number) >= -1 ? (x as number) : -1);

const span = (x: unknown): Span => { const s = object(x); return { text: text(s.text), ...(s.bold === true && { bold: true }), ...(s.italic === true && { italic: true }) }; };
const block = (x: unknown): Block => { const b = object(x); return { ...(b.bullet === true && { bullet: true }), spans: list(b.spans).map(span) }; };
const rich = (x: unknown): Rich => list(x).map(block);

function detail(x: unknown): Detail {
  const d = object(x), kind = lists.details.find((k) => k.key === d.kind);
  must(!!kind);
  return { id: '', kind: kind.key as DetailKey, fact: kind.date ? date(d.fact) : text(d.fact), words: both(d.words, text) };
}

function me(x: unknown): Me {
  const m = object(x);
  return { photo: photo(m.photo), name: both(m.name, text), job: both(m.job, text), email: text(m.email), phone: text(m.phone), city: both(m.city, text), details: list(m.details).map(detail), check: both(m.check, yes) };
}

function item(x: unknown): Item {
  const i = object(x);
  return newItem({
    title: both(i.title, text), second: both(i.second, text), city: both(i.city, text), text: both(i.text, rich), from: date(i.from), to: date(i.to), now: yes(i.now),
    link: text(i.link), phone: text(i.phone), email: text(i.email), level: level(i.level), hidden: yes(i.hidden), check: both(i.check, yes)
  });
}

function section(x: unknown): Section {
  const s = object(x), kind = lists.kinds.find((k) => k.key === s.kind);
  must(!!kind);
  return newSection(kind.key as Kind, { name: both(s.name, text), text: both(s.text, rich), hidden: yes(s.hidden), side: yes(s.side), levels: yes(s.levels), items: list(s.items).map(item), check: both(s.check, yes) });
}

/* a template or a value that we do not have is left out, because the words matter more */
function look(x: unknown): Look {
  const { template, changes } = object(x), known = lists.templates.some((t) => t.key === template);
  return { template: known ? (template as string) : lists.templates[0].key, changes: Object.fromEntries(Object.entries(object(changes)).filter(([key, value]) => !wrongValue(lists, key, value))) };
}

/* with new ids, so that it never takes the place of another CV. null: not a saved CV */
export function fromFile(words: string): Cv | null {
  try {
    const file = object(JSON.parse(words));
    must(file.app === 'cv' && file.version === VERSION);
    const cv = object(file.cv);
    return copyCv({ id: '', look: look(cv.look), me: me(cv.me), sections: list(cv.sections).map(section) });
  } catch { return null; }
}

/* English letters are the safest for upload forms, so the name comes from the English CV */
export function fileName(cv: Cv, what: 'Arabic' | 'English' | 'edit'): string {
  const name = cv.me.name[1].normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^A-Za-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');
  return `${name && `${name}-`}CV-${what === 'edit' ? 'for-editing.json' : `${what}.pdf`}`;
}
