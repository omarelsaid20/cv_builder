/* Small helpers that change one place of a CV and keep the rest. */
import type { Both, Cv, Item, Lang, Section } from './types.ts';

export const put = <T>(both: Both<T>, lang: Lang, value: T): Both<T> => (lang ? [both[0], value] : [value, both[1]]);

export const inSection = (id: string, make: (now: Section) => Section) => (cv: Cv): Cv => ({ ...cv, sections: cv.sections.map((s) => (s.id === id ? make(s) : s)) });

export const inItem = (section: string, id: string, make: (now: Item) => Item) => inSection(section, (s) => ({ ...s, items: s.items.map((x) => (x.id === id ? make(x) : x)) }));

/* one line of a list goes to another place */
export function moved<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list], [one] = next.splice(from, 1);
  next.splice(to, 0, one);
  return next;
}
