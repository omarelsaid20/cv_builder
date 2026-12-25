import { readFileSync } from 'node:fs';
import { create, type Font as FontFile } from 'fontkit';
import { expect, test } from 'vitest';
import type { Cv, Lang } from '../../src/cv/types.ts';
import { packageOf } from '../../src/lists/check.ts';
import { lists, type Font } from '../../src/lists/index.ts';
import { COMMON, needsOf } from '../../src/page/fonts.ts';
import { bullets, E2, named, withJob } from '../help/cvs.ts';

const files = (cv: Cv, lang: Lang) => needsOf(cv, lang).map((n) => `${n.key} ${n.part} ${n.weight}${n.italic ? ' italic' : ''}`).sort();

const fileOf = (font: Font, part: string, weight: number) => { const name = packageOf(font.family); return create(readFileSync(`node_modules/@fontsource/${name}/files/${name}-${part}-${weight}-normal.woff`)) as FontFile; };
function lettersOutside(ranges: string, file: FontFile): string[] {
  const all = ranges.split(',').flatMap((r) => { const [a, b = a] = r.replace('U+', '').split('-').map((x) => parseInt(x, 16)); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
  return all.filter((c) => !file.hasGlyphForCodePoint(c)).map((c) => c.toString(16));
}

test('an Arabic page uses the Arabic font for everything', () => expect(files(E2, 0)).toEqual(['cairo arabic 400', 'cairo arabic 700', 'cairo latin 400', 'cairo latin 700']));

test('an English page without Arabic letters loads no Arabic font', () => expect(files(E2, 1)).toEqual(['mont latin 400', 'mont latin 700']));

test('one Arabic word brings the second font', () => expect(files(withJob({ title: ['', 'نيل'] }), 1)).toContain('plex arabic 700'));

test('so does a letter that the chosen Arabic font has not', () => {
  expect(files(named('گلناز', '', 'dates'), 0)).toContain('plex arabic 700');
  expect(files(named('مريم', '', 'dates'), 0)).not.toContain('plex arabic 700');
});

test('Wałęsa needs more letters', () => expect(files(named('', 'Wałęsa'), 1)).toContain('plexe latin-ext 700'));

test('Wałęsa in Tajawal, which has no more letters, brings the second font', () => expect(files(named('Wałęsa', '', 'soft'), 0)).toContain('plex latin-ext 700'));

test('slanted text brings the slanted file', () => expect(files(withJob({ text: [[], bullets([{ text: 'three sites', italic: true }])] }), 1)).toContain('plexe latin 400 italic'));

test('Arabic text never slants, also where the font has a slanted file', () => {
  const cv = withJob({ title: ['ممرضة', ''], text: [bullets([{ text: 'ثلاثة مواقع', italic: true }]), []] });
  expect(files({ ...cv, look: { template: 'classic', changes: {} } }, 0).filter((x) => x.includes('italic'))).toEqual([]);
});

test('another font for the name and the titles', () => {
  const cv = named('', 'Sara Adel');
  expect(files({ ...cv, look: { template: 'clear', changes: { headFontEn: 'lora' } } }, 1)).toContain('lora latin 700');
});

test('what does not show needs no font', () => expect(files(withJob({ title: ['', 'Wałęsa'], hidden: true }), 1)).not.toContain('plexe latin-ext 700'));

test('COMMON is true for the real files', () => {
  for (const f of lists.fonts[0]) for (const w of [400, 700]) expect(lettersOutside(COMMON, fileOf(f, 'arabic', w)), f.family).toEqual([]);
});
