import { expect, test } from 'vitest';
import { showDate, showRange } from '../../src/cv/dates.ts';
import { valuesOf } from '../../src/cv/look.ts';
import { copyCv, newCv, newSection } from '../../src/cv/make.ts';
import { asText, pasted } from '../../src/cv/rich.ts';
import { sectionName, sectionShows } from '../../src/cv/shows.ts';
import type { Cv } from '../../src/cv/types.ts';
import { TEXTS } from '../../src/texts.ts';
import { bullets, E1, noIds } from '../help/cvs.ts';

const job = E1.sections[1].items[1];                              // 2019-08 to 2022-02

test('dates', () => {
  expect([showDate('2024-03', 1, 'my'), showDate('2024-03', 0, 'my'), showDate('2024-03', 0, 'num'), showDate('2024-03', 1, 'y')]).toEqual(['Mar 2024', 'مارس 2024', '03/2024', '2024']);
  expect([showDate('2024', 1, 'my'), showDate('1998-04-12', 1, 'my'), showDate('1998-04-12', 0, 'y'), showDate('', 1, 'my')]).toEqual(['2024', '12 Apr 1998', '12 أبريل 1998', '']);
});

test('from and to', () => {
  expect(showRange(job, 2, 1, 'my')).toBe('Aug 2019 – Feb 2022');
  expect(showRange(job, 2, 0, 'my')).toBe('أغسطس 2019 – فبراير 2022');
  expect(showRange({ ...job, now: true }, 2, 0, 'num')).toBe('08/2019 – حتى الآن');
  expect(showRange({ ...job, from: '2020', to: '2020' }, 2, 1, 'my')).toBe('2020');
  expect(showRange({ ...job, from: '', to: '2020-05' }, 2, 1, 'my')).toBe('May 2020');
  expect(showRange({ ...job, from: '', to: '', now: true }, 2, 1, 'my')).toBe('');
});

test('the words of a text', () => expect(asText(bullets([{ text: 'Led ' }, { text: 'three', bold: true }, { text: ' sites' }], 'and more'))).toBe('Led three sites and more'));

test('the bullets of old CVs, also behind marks that nobody sees', () => {
  expect(pasted('\uf0b7 A\n\u200f• B\n●C\n○ D\n■ E\n➢ F\n✓ G\n\u202b▪ H')).toEqual([...'ABCDEFGH'].map((text) => ({ bullet: true, text })));
  expect(pasted('Call \uf0951 *5')).toEqual([{ bullet: false, text: 'Call 1 *5' }]);      // no font draws the letters of icon fonts
});

test('pasted text becomes lines and bullets', () => {
  expect(pasted('•\tSupervised a tower\r\n· Checked drawings\n\n- 3 schools')).toEqual(['Supervised a tower', 'Checked drawings', '3 schools'].map((text) => ({ bullet: true, text })));
  expect(pasted('Grade: very good\n2019-2022\n-5 degrees')).toEqual(['Grade: very good', '2019-2022', '-5 degrees'].map((text) => ({ bullet: false, text })));
});

test('two columns leave no room for titles in the margin', () => expect(valuesOf({ template: 'soft', changes: { titles: 'margin' } }).titles).toBe('plain'));

test('an unknown template is Clear', () => expect(valuesOf({ template: 'gone', changes: {} })).toEqual(valuesOf({ template: 'clear', changes: {} })));

test('a new CV', () => {
  expect(newCv('clear').sections.map((s) => s.kind)).toEqual(['about', 'work', 'education', 'skills', 'languages']);
  expect([newSection('languages').levels, newSection('skills').levels, newSection('interests').side, newSection('work').side]).toEqual([true, false, true, false]);
});

test('only what is written shows', () => {
  expect(newCv('clear').sections.some((s) => sectionShows(s, 0) || sectionShows(s, 1))).toBe(false);
  expect(sectionShows(E1.sections[1], 1)).toBe(true);
  expect(sectionShows({ ...E1.sections[1], items: [{ ...job, hidden: true }] }, 1)).toBe(false);
});

test('names of sections', () => {
  expect(sectionName(newSection('work', { name: ['', 'Clinical experience'] }), 1)).toBe('Clinical experience');
  expect(sectionName(newSection('work', { name: ['', 'Clinical experience'] }), 0)).toBe('الخبرة العملية');
  expect([sectionName(newSection('own', { name: ['', 'Patents'] }), 0), sectionName(newSection('own'), 1)]).toEqual(['', '']);
});

test('every text is in both languages, and only there', () => {
  for (const [key, [ar, en]] of Object.entries(TEXTS)) if (key !== 'lang' && key !== 'like') {
    expect(ar && en, key).toBeTruthy();
    expect(ar.replace(/PDF|JPG|PNG|Safari|Chrome|\{\w+\}/g, ''), key).not.toMatch(/[A-Za-z]/);
    expect(en, key).not.toMatch(/[\u0600-\u06ff]/);
  }
});

test('a copy shares no id', () => {
  const ids = (c: Cv) => JSON.stringify(c).match(/"id":"[^"]+"/g)!;
  expect(ids(copyCv(E1)).some((x) => ids(E1).includes(x))).toBe(false);
  expect(noIds(copyCv(E1))).toEqual(noIds(E1));
});
