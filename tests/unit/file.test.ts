import { expect, test } from 'vitest';
import { fileName, fromFile, toFile } from '../../src/cv/file.ts';
import { E1, longCv, named, noIds } from '../help/cvs.ts';

const changed = (fn: (file: any) => void) => { const f = JSON.parse(toFile(E1)); fn(f); return JSON.stringify(f); };

test('a file gives back the same CV with new ids', () => {
  const back = fromFile(toFile(E1))!;
  expect(noIds(back)).toEqual(noIds(E1));
  expect(back.id).not.toBe(E1.id);
  expect(noIds(fromFile(toFile(longCv(24))))).toEqual(noIds(longCv(24)));
});

test.each([
  '', 'hello', '{}', '[]', 'null', toFile(E1).slice(0, -5),
  changed((f) => { f.version = 2; }),
  changed((f) => { f.cv.sections[0].kind = 'spy'; }),
  changed((f) => { f.cv.sections[1].items[0].title = ['a']; }),
  changed((f) => { f.cv.sections[0].text[1] = [{ spans: 'x' }]; })
])('refuses file %#', (text) => expect(fromFile(text)).toBeNull());

test('a wrong date, level or photo is left out, and every word stays', () => {
  const back = fromFile(changed((f) => {
    f.cv.me.photo = 'https://x.example/a.jpg'; f.cv.me.details = [{ kind: 'birth', fact: '19985-04-12', words: ['', ''] }];
    Object.assign(f.cv.sections[1].items[0], { from: 'May', to: '2020-13', level: '9' });
  }))!, job = E1.sections[1].items[0];
  expect(back.me).toMatchObject({ photo: '', name: E1.me.name, details: [{ kind: 'birth', fact: '' }] });
  expect(back.sections[1].items[0]).toMatchObject({ title: job.title, text: job.text, from: '', to: '', level: -1 });
});

test('takes only what a CV has', () => {
  expect(noIds(fromFile(changed((f) => { f.cv.me.extra = f.cv.extra = f.cv.sections[1].items[0].extra = 1; }))!)).toEqual(noIds(E1));
});

test('a look that we do not have', () => {
  const file = changed((f) => { f.cv.look = { template: 'gone', changes: { colour: 'url(//x.example)', text: 500, fontAr: 'cairo', toString: 1 } }; });
  expect(fromFile(file)!.look).toEqual({ template: 'clear', changes: { fontAr: 'cairo' } });
});

test('names of files', () => {
  expect([fileName(E1, 'Arabic'), fileName(E1, 'English'), fileName(E1, 'edit')]).toEqual(['Mariam-Hassan-CV-Arabic.pdf', 'Mariam-Hassan-CV-English.pdf', 'Mariam-Hassan-CV-for-editing.json']);
  expect([fileName(named('مريم', ''), 'Arabic'), fileName(named('', 'Zoë  O’Neil '), 'English')]).toEqual(['CV-Arabic.pdf', 'Zoe-O-Neil-CV-English.pdf']);
});
