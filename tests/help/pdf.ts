/* Reads a PDF back with two other programs: pdf.js (Firefox) and PDFium (Chrome). Without any code of src/pdf. */
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { PNG } from 'pngjs';

/* one form for the same word: no marks, no format characters */
export const plain = (text: string): string => text.normalize('NFKC').replace(/[\p{Mn}\p{Cf}]/gu, '').replace(/\p{Cc}/gu, ' ');

const open = (pdf: Uint8Array) => getDocument({ data: new Uint8Array(pdf), verbosity: 0 });

async function eachPage<T>(pdf: Uint8Array, read: (page: Awaited<ReturnType<Awaited<ReturnType<typeof open>['promise']>['getPage']>>) => Promise<T>): Promise<T[]> {
  const task = open(pdf), file = await task.promise, out: T[] = [];
  for (let n = 1; n <= file.numPages; n++) out.push(await read(await file.getPage(n)));
  await task.destroy();
  return out;
}

type Item = { str: string; x: number; y: number; width: number; size: number };
const items = (pdf: Uint8Array): Promise<Item[][]> => eachPage(pdf, async (page) => (await page.getTextContent()).items.flatMap((x) =>
  'str' in x && x.str ? [{ str: x.str, x: x.transform[4], y: x.transform[5], width: x.width, size: Math.hypot(x.transform[2], x.transform[3]) }] : []));

/* for each page its words in order. Empty room between two texts on one line is a space */
export async function words(pdf: Uint8Array): Promise<string[][]> {
  return (await items(pdf)).map((page) => {
    let text = '', last: Item | undefined;
    for (const x of page) {
      if (last && (Math.abs(x.y - last.y) > x.size / 2 || Math.max(x.x - last.x - last.width, last.x - x.x - x.width) > 0.8)) text += ' ';
      text += x.str;
      last = x;
    }
    return plain(text).split(/\s+/).filter(Boolean);
  });
}

/* the letters of these words in sorted order, without brackets and the like, because PDFium turns those around */
export const lettersOf = (list: string[]): string => [...plain(list.join('')).replace(/[\s()[\]{}<>«»‹›≤≥]/g, '')].sort().join('');

let library: Promise<PDFiumLibrary> | undefined;
async function pdfium<T>(pdf: Uint8Array, read: (file: Awaited<ReturnType<PDFiumLibrary['loadDocument']>>) => Promise<T> | T): Promise<T> {
  const file = await (await (library ??= PDFiumLibrary.init())).loadDocument(pdf);
  try { return await read(file); } finally { file.destroy(); }
}

/* for each page its letters, in the same form as lettersOf */
export const letters = (pdf: Uint8Array): Promise<string[]> => pdfium(pdf, (file) => [...file.pages()].map((page) => lettersOf([page.getText()])));

/* the width of each text in points */
export const widths = async (pdf: Uint8Array): Promise<number[]> => (await items(pdf)).flat().map((x) => x.width);

export const links = async (pdf: Uint8Array): Promise<string[]> => (await eachPage(pdf, (page) => page.getAnnotations())).flat().flatMap((x) => (x.url ? [String(x.url)] : []));

export async function about(pdf: Uint8Array): Promise<{ title: string; lang: string; producer: string; creator: string }> {
  const task = open(pdf), { info } = await (await task.promise).getMetadata() as { info: Record<string, string | null> };
  await task.destroy();
  return { title: info.Title ?? '', lang: info.Language ?? '', producer: info.Producer ?? '', creator: info.Creator ?? '' };
}

/* a picture of double size becomes 794 x 1123. Thin lines are drawn better in double size */
export function half(double: PNG): PNG {
  const width = double.width / 2, height = double.height / 2, out = new PNG({ width, height });
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let c = 0; c < 4; c++) {
    const at = (y * 2 * double.width + x * 2) * 4 + c, below = at + double.width * 4;
    out.data[(y * width + x) * 4 + c] = (double.data[at] + double.data[at + 4] + double.data[below] + double.data[below + 4]) / 4;
  }
  return out;
}

/* one page as PDFium draws it, 794 x 1123 */
export const picture = (pdf: Uint8Array, page: number): Promise<PNG> => pdfium(pdf, async (file) => {
  const drawn = await file.getPage(page).render({ width: 1588, height: 2246, render: 'bitmap' }), out = new PNG({ width: drawn.width, height: drawn.height });
  out.data.set(drawn.data);
  return half(out);
});

/* each point becomes the middle of the 9 points around it */
function blurred({ width, height, data }: PNG): Float32Array {
  const out = new Float32Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let c = 0; c < 3; c++) {
    let sum = 0, n = 0;
    for (let b = Math.max(0, y - 1); b <= Math.min(height - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(width - 1, x + 1); a++) { sum += data[(b * width + a) * 4 + c]; n++; }
    out[(y * width + x) * 3 + c] = sum / n;
  }
  return out;
}

const SPOT = { wide: 10, high: 16, step: 2 };      // about as big as one letter

/* Where a colour differs clearly. page: the part of all points. spot: the part of the points in the worst place as big as a letter, and where that is */
export function difference(a: PNG, b: PNG): { page: number; spot: number; at: [number, number] } {
  if (a.width !== b.width || a.height !== b.height) throw new Error(`sizes differ: ${a.width} x ${a.height}, ${b.width} x ${b.height}`);
  const { width, height } = a, one = blurred(a), two = blurred(b), sums = new Uint32Array((width + 1) * (height + 1)), sum = (x: number, y: number) => sums[y * (width + 1) + x];      // sums: all clear differences above and left of a point
  for (let y = 0; y < height; y++) for (let x = 0, row = 0; x < width; x++) {
    const i = (y * width + x) * 3;
    if ([0, 1, 2].some((c) => Math.abs(one[i + c] - two[i + c]) > 70)) row++;
    sums[(y + 1) * (width + 1) + x + 1] = sum(x + 1, y) + row;
  }
  let most = 0, at: [number, number] = [0, 0];
  for (let y = 0; y + SPOT.high <= height; y += SPOT.step) for (let x = 0; x + SPOT.wide <= width; x += SPOT.step) {
    const n = sum(x + SPOT.wide, y + SPOT.high) - sum(x, y + SPOT.high) - sum(x + SPOT.wide, y) + sum(x, y);
    if (n > most) { most = n; at = [x, y]; }
  }
  return { page: sum(width, height) / (width * height), spot: most / (SPOT.wide * SPOT.high), at };
}
