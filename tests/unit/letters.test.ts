import { readFileSync } from 'node:fs';
import { create, type Font } from 'fontkit';
import PDFDocument from 'pdfkit';
import { expect, test } from 'vitest';
import { letterWriter } from '../../src/pdf/letters.ts';
import { difference, letters, lettersOf, picture, widths, words } from '../help/pdf.ts';

function open(file: string): Font {
  const [, name, part] = file.match(/^(.+)-(arabic|latin-ext|latin)$/)!;
  return create(readFileSync(`node_modules/@fontsource/${name}/files/${name}-${part}-400-normal.woff`)) as Font;
}

/* a PDF with one page, made by this */
async function pdfOf(file: string, write: (writer: ReturnType<typeof letterWriter>) => void): Promise<Uint8Array> {
  const doc = new PDFDocument({ font: null as unknown as string, autoFirstPage: false }), parts: Uint8Array[] = [], done = new Promise((end) => doc.on('end', end));
  doc.on('data', (part: Uint8Array) => parts.push(part));
  doc.addPage({ size: 'A4', margin: 0 });
  const writer = letterWriter(doc, open(file));
  write(writer); writer.close(); doc.end();
  await done;
  return Buffer.concat(parts);
}
const wide = (file: string, text: string) => { const font = open(file); return (font.layout(text).advanceWidth / font.unitsPerEm) * 20; };
const one = (file: string, text: string, rtl: boolean) => pdfOf(file, (w) => w.draw(text, 40, 60, 20, wide(file, text), rtl, false));
const dark = async (pdf: Uint8Array) => { const { data } = await picture(pdf, 0); let n = 0; for (let i = 0; i < data.length; i += 4) if (data[i] < 128) n++; return n; };

test.each<[string, string, boolean, string[]]>([
  ['cairo-arabic', 'الإشراف على تنفيذ برج سكني', true, ['الإشراف', 'على', 'تنفيذ', 'برج', 'سكني']],
  ['amiri-arabic', 'لا لأنّ الأول والحضّانات', true, ['لا', 'لأن', 'الأول', 'والحضانات']],
  ['noto-naskh-arabic-arabic', 'مدرسة ثانوية، بنات', true, ['مدرسة', 'ثانوية،', 'بنات']],
  ['eb-garamond-latin', 'Office of affairs (PMP)', false, ['Office', 'of', 'affairs', '(PMP)']]
])('%s gives back every letter in order', async (file, text, rtl, expected) => {
  const pdf = await one(file, text, rtl), font = open(file);
  expect((await words(pdf)).flat()).toEqual(expected);
  expect(await letters(pdf)).toEqual([lettersOf(expected)]);
  expect((await widths(pdf)).reduce((a, b) => a + b)).toBeCloseTo((font.layout(text).advanceWidth / font.unitsPerEm) * 20, 1);      // the codes are as wide as the text
});

test('the letters are drawn, also the dots that a font moves', async () => {
  const file = 'noto-naskh-arabic-arabic', dots = await dark(await one(file, 'ببب', true)), none = await dark(await one(file, 'ٮٮٮ', true));
  expect(none).toBeGreaterThan(0); expect(dots).toBeGreaterThan(none);
});

test('a space at the end is a real one, on the side where the text ends', async () => {
  const gap = 0.28 * 20;
  const en = await pdfOf('eb-garamond-latin', (w) => { w.draw('Site', 40, 60, 20, 0, false, true); w.draw('Engineer', 40 + wide('eb-garamond-latin', 'Site') + gap, 60, 20, 0, false, false); });
  expect(await words(en)).toEqual([['Site', 'Engineer']]);
  expect((await widths(en)).reduce((a, b) => a + b)).toBeCloseTo(wide('eb-garamond-latin', 'Site') + gap + wide('eb-garamond-latin', 'Engineer'), 1);
  const ar = await pdfOf('cairo-arabic', (w) => { w.draw('مهندسة', 200, 60, 20, 0, true, true); w.draw('مدنية', 200 - gap - wide('cairo-arabic', 'مدنية'), 60, 20, 0, true, false); });
  expect(await words(ar)).toEqual([['مهندسة', 'مدنية']]);
  const alone = async (space: boolean) => picture(await pdfOf('cairo-arabic', (w) => w.draw('مهندسة', 200, 60, 20, 0, true, space)), 0);
  expect(difference(await alone(true), await alone(false)).page).toBe(0);      // the letters stay at their place
});

test('hidden letters are read and not seen', async () => {
  const pdf = await pdfOf('eb-garamond-latin', (w) => w.hidden('Русский 😀', 40, 60, 20, 90, false));
  expect((await words(pdf)).flat()).toEqual(['Русский', '😀']);
  expect((await widths(pdf)).reduce((a, b) => a + b)).toBeCloseTo(90, 1);
  expect(await dark(pdf)).toBe(0);
});

test('one hidden letter alone is read by both programs', async () => {
  const pdf = await pdfOf('eb-garamond-latin', (w) => { w.draw('Zo', 20, 60, 20, 0, false, true); w.hidden('✓', 60, 60, 20, 20, false); });
  expect((await words(pdf)).flat()).toEqual(['Zo', '✓']);
  expect(await letters(pdf)).toEqual([lettersOf(['Zo', '✓'])]);
});
