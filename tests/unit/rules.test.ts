import { expect, test } from 'vitest';
import { newItem, newSection } from '../../src/cv/make.ts';
import { confirm, digits, mark, missing, setListWord, setTemplate, tidy, written } from '../../src/cv/rules.ts';
import type { Item, Lang, Section } from '../../src/cv/types.ts';
import { lists } from '../../src/lists/index.ts';
import { E1, HALF, named, onlyIn } from '../help/cvs.ts';

const E = E1.sections[1].items[0], skills = E1.sections[5];
const write = (now: Item, start: Item, lang: Lang, v: string) => mark<Item>({ ...now, title: lang ? [now.title[0], v] : [v, now.title[1]] }, start, lang);
const setSkill = (n: number, v: string): Section => ({ ...skills, items: skills.items.map((x, k) => (k === n ? setListWord(x, 0, v) : x)) });

test('a changed text marks the other language', () => {
  const e = write(E, E, 0, 'مهندسة تنفيذ');
  expect(e.check).toEqual([false, true]);
  expect(confirm(e, 1).check).toEqual([false, false]);
  expect(write(e, E, 0, E.title[0]).check).toEqual([false, false]);      // the old words are back
});

test('the first words of a language are not a change', () => {
  const start = onlyIn(E1, 0).sections[1].items[0];
  let now = start;
  for (const v of ['S', 'Si', 'Site']) now = write(now, start, 1, v);
  expect(now.check).toEqual([false, false]);
});

test('the answer to a mark makes no new mark', () => {
  const m: Item = { ...E, check: [false, true] };
  expect(write(m, m, 1, 'Senior site engineer').check).toEqual([false, false]);
});

test('bold is not a change', () => {
  const bold = E.text[0].map((b) => ({ ...b, spans: b.spans.map((s) => ({ ...s, bold: true as const })) }));
  expect(mark<Item>({ ...E, text: [bold, E.text[1]] }, E, 0).check).toEqual([false, false]);
});

test('a changed name or a changed detail marks the personal details', () => {
  const me = { ...E1.me, details: [{ id: 'd', kind: 'marital' as const, fact: '', words: ['متزوجة', 'Married'] as [string, string] }] };
  expect(mark({ ...me, name: ['مريم حسين', me.name[1]] }, me, 0).check).toEqual([false, true]);
  expect(mark({ ...me, details: [{ ...me.details[0], words: ['متزوجة', 'Single'] }] }, me, 1).check).toEqual([true, false]);
  expect(mark({ ...me, phone: '1' }, me, 0).check).toEqual([false, false]);
});

test('a changed skill marks the list, a copied word does not', () => {
  expect(mark(setSkill(2, 'قيادة الفرق'), skills, 0).check).toEqual([false, true]);
  expect(mark(setSkill(0, 'Civil 3D'), skills, 0).check).toEqual([false, false]);
});

test('AutoCAD goes to both, until the other one is changed', () => {
  let x = newItem();
  for (const v of ['A', 'Auto', 'AutoCAD']) x = setListWord(x, 0, v);
  expect(x.title).toEqual(['AutoCAD', 'AutoCAD']);
  x = setListWord(x, 1, 'AutoCAD 2024');
  expect(setListWord(x, 0, 'أوتوكاد').title).toEqual(['أوتوكاد', 'AutoCAD 2024']);
  expect(setListWord(newItem(), 1, 'Teamwork').title).toEqual(['', 'Teamwork']);      // never from English to Arabic
});

test('an English word does not go away when the Arabic one gets Arabic letters', () => {
  const type = (from: Item, words: string[]) => words.reduce((x, v) => setListWord(x, 0, v, from), from).title;
  expect(type(newItem({ title: ['', 'Excel'] }), ['E', 'Ex', 'Exc', 'Exce', 'Excel', 'إ', 'إك'])).toEqual(['إك', 'Excel']);      // written in English first
  expect(type(newItem({ title: ['Excel', 'Excel'] }), ['Exce', 'E', '', 'إ', 'إكسل'])).toEqual(['إكسل', 'Excel']);
  expect(type(newItem(), ['AutoCAD', 'أ', 'أوتوكاد'])).toEqual(['أوتوكاد', 'AutoCAD']);
  expect(type(newItem(), ['A', 'Au', 'A', '', 'أ'])).toEqual(['أ', '']);      // taken back, so nothing is left of it
});

test('copied words alone are not an English CV', () => {
  const cv = { ...named('مريم', ''), sections: [newSection('skills', { items: [newItem({ title: ['Revit', 'Revit'] })] })] };
  expect([written(cv, 0), written(cv, 1)]).toEqual([true, false]);
});

test('hidden words alone are not a CV', () => {
  const job = newItem({ title: ['', 'Nurse'] });
  expect(written({ ...named('', ''), sections: [newSection('work', { items: [job] })] }, 1)).toBe(true);
  expect(written({ ...named('', ''), sections: [newSection('work', { hidden: true, items: [job] })] }, 1)).toBe(false);
});

test('what is missing', () => {
  expect(missing(HALF, 1)).toEqual(['me', 'i:a2:w1', 'i:a4:e1', 's:a6']);
  expect(missing(HALF, 0)).toEqual([]);
  const own = newSection('own', { id: 'x', name: ['براءات', ''], items: [newItem({ id: 'y', title: ['أ', 'A'] })] });
  expect(missing({ ...named('', ''), sections: [own] }, 1)).toEqual(['i:x:y']);      // its name is written in that form
});

test('a new template keeps only letters, sizes, spaces, colour, date form and photo', () => {
  expect(Object.keys(setTemplate({ template: 'clear', changes: { ...lists.base } }, 'band').changes).sort()).toEqual(['colour', 'dateForm', 'fontAr', 'fontEn', 'gap', 'headFontAr', 'headFontEn', 'line', 'marginX', 'marginY', 'namePlus', 'photo', 'text', 'titlePlus']);
});

test('empty entries go away', () => {
  const cv = structuredClone(E1);
  cv.sections[1].items.push(newItem({ id: 'n' }));
  expect(tidy(cv)).toEqual(E1);
  expect(tidy(cv, 'i:a2:n')).toBe(cv);
  expect(tidy(E1)).toBe(E1);
});

test('an entry with only a date, a link or a phone stays', () => {
  for (const more of [{ from: '2020' }, { link: 'b.co' }, { phone: '1' }, { email: 'a@b.co' }]) {
    const cv = { ...named('', 'A'), sections: [newSection('own', { items: [newItem(more)] })] };
    expect(tidy(cv)).toBe(cv);
  }
});

test('digits', () => expect(digits('٠١٠٠ ٥٥٥ ۰۱۳۴')).toBe('0100 555 0134'));
