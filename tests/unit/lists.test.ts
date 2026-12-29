import { globSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test } from 'vitest';
import { checkFiles, checkLists } from '../../src/lists/check.ts';
import names from '../../src/lists/font-names.json';
import { lists, type Lists } from '../../src/lists/index.ts';

const broken = (change: (l: Lists) => void) => { const l = structuredClone(lists); change(l); return checkLists(l); };
const files = new Set(globSync('node_modules/@fontsource/*/files/*.woff').map((f) => basename(f)));

test('every line of every list is right', () => expect([...checkLists(lists), ...checkFiles(lists, files)]).toEqual([]));

test('every font has its name drawn', () => {
  expect(Object.keys(names)).toEqual(lists.fonts.flat().map((f) => f.key));
  for (const { width, path } of Object.values(names)) { expect(width).toBeGreaterThan(20); expect(path).toMatch(/^M[-\d .MLQCZ]+$/); }
});

test('nothing of the design is missing', () => expect([lists.kinds, lists.details, lists.fonts[0], lists.fonts[1], lists.colours, lists.templates, lists.titles, lists.sizes, lists.layout].map((x) => x.length)).toEqual([15, 9, 12, 12, 10, 10, 7, 7, 9]));

test.each<[string, (l: Lists) => void]>([
  ['templates clear: no English name', (l) => { l.templates[0].name = ['واضح', '']; }],
  ['templates clear: the English name has Arabic letters', (l) => { l.templates[0].name = ['واضح', 'واضح']; }],
  ['templates clear: no font comic', (l) => { l.templates[0].values.fontEn = 'comic'; }],
  ['templates clear: text 7 is not from 8 to 13', (l) => { l.templates[0].values.text = 7; }],
  ['templates clear: no colour #123456', (l) => { l.templates[0].values.colour = '#123456'; }],
  ['templates clear: no choice big for photo', (l) => { l.templates[0].values.photo = 'big' as never; }],
  ['colours #8A7A00: contrast 4.3 is less than 4.5', (l) => { l.colours[0].colour = '#8A7A00'; }],
  ['colours #7A6A00: yellow', (l) => { l.colours[0].colour = '#7A6A00'; }],      // a hue from 40 to 70 degrees
  ['fonts lora: twice', (l) => { l.fonts[1][0].key = 'lora'; }]
])('says: %s', (sentence, change) => expect(broken(change)).toContain(sentence));

test('says which font file is missing', () => {
  const less = new Set(files); less.delete('ibm-plex-sans-latin-700-italic.woff');
  expect(checkFiles(lists, less)).toEqual(['fonts plexe: no file ibm-plex-sans-latin-700-italic.woff']);
});
