/* Reads the drawn CV page like a person would: which words can be seen, and where. Without any code of src/page or src/pdf. */
import type { Page } from '@playwright/test';
import type { Cv, Lang } from '../../src/cv/types.ts';
import type {} from '../../src/lab.tsx';      // for the type of window.lab

/* draws it in the test page at scale 1 */
export const show = (page: Page, cv: Cv, lang: Lang): Promise<void> => page.evaluate(([c, l]) => window.lab.show(c, l), [cv, lang] as const);

type Word = { text: string; page: number; bad: string; place: number; first: boolean; last: boolean; left: number; right: number; mid: number; parts: string[] };      // place: 0 header, 1 contacts, 2 main column, 3 side column. first, last: it stands at an end of its text. left, right: of its text on this line. parts: a long word can stand on two lines

const seen = (page: Page): Promise<Word[]> => page.evaluate(() => {
  const out: Word[] = [];
  document.querySelectorAll('.pg').forEach((pg, n) => {
    const sheet = pg.querySelector('.sheet')!.getBoundingClientRect(), walk = document.createTreeWalker(pg.querySelector('.sheet')!, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      const parent = node.parentElement!, window = (parent.closest('.win') ?? pg).getBoundingClientRect(), column = parent.closest<HTMLElement>('.flow'), size = parseFloat(getComputedStyle(parent).fontSize);
      const room = (column ?? parent.closest('.hd')!).getBoundingClientRect(), free = column ? (sheet.height - Number(column.dataset.high)) / 2 : 0;
      const place = parent.closest('.hd') ? 0 : parent.closest('.main') ? 2 : parent.closest('section')?.querySelector('[data-part="me"]') ? 1 : 3;
      for (const word of node.data.matchAll(/\S+/g)) {
        range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
        const boxes = [...range.getClientRects()].filter((r) => r.width > 0).map((r) => ({ left: r.left, right: r.right, mid: (r.top + r.bottom) / 2 })), here = boxes.filter((r) => r.mid > window.top && r.mid < window.bottom);
        if (!here.includes(boxes[0])) continue;
        /* a third of the letter size above and below the middle must be seen whole, inside the margins */
        const bad = here.flatMap((r) => [
          ...(r.left < room.left - 1 || r.right > room.right + 1 || r.left < window.left || r.right > window.right ? [`${word[0]}: ${Math.round(r.left - room.left)} to ${Math.round(r.right - room.left)} of ${Math.round(room.width)}`] : []),
          ...(r.mid - size / 3 < Math.max(window.top, sheet.top + free - 1) || r.mid + size / 3 > Math.min(window.bottom, sheet.bottom - free + 3) ? [`${word[0]}: cut at ${Math.round(r.mid - sheet.top)} on page ${n + 1}`] : [])
        ]);
        const { mid } = here[0], parts = [''];
        for (let i = 0, line = mid; boxes.length > 1 && i < word[0].length; i++) {      // letter by letter
          range.setStart(node, word.index + i); range.setEnd(node, word.index + i + 1);
          const r = range.getBoundingClientRect(), at = (r.top + r.bottom) / 2;
          if (r.width && Math.abs(at - line) > size / 2) { parts.push(''); line = at; }
          parts[parts.length - 1] += word[0][i];
        }
        range.selectNodeContents(node);
        const line = [...range.getClientRects()].filter((r) => r.width > 0 && Math.abs((r.top + r.bottom) / 2 - mid) < 3);
        out.push({ text: word[0], parts: boxes.length > 1 ? parts : [word[0]], page: n, bad: bad.join(', '), place, first: !word.index, last: word.index + word[0].length === node.data.length, left: Math.min(...line.map((r) => r.left)), right: Math.max(...line.map((r) => r.right)), mid });
      }
    }
  });
  return out;
});

/* the words that can be seen on each page */
export async function pageWords(page: Page): Promise<string[][]> {
  const words = await seen(page), count = await page.locator('.pg').count();
  return Array.from({ length: count }, (_, n) => words.filter((w) => w.page === n).map((w) => w.text));
}

/* the same words as a program should read them in the PDF: the contacts right after the header, two texts that touch are one word, and a word on two lines is two */
export async function readWords(page: Page): Promise<string[][]> {
  const words = await seen(page), count = await page.locator('.pg').count();
  return Array.from({ length: count }, (_, n) => {
    const out: string[] = [];
    let before: Word | undefined;
    for (const w of words.filter((x) => x.page === n).sort((a, b) => a.place - b.place)) {
      const touch = before?.last && w.first && Math.abs(before.mid - w.mid) < 3 && Math.max(w.left - before.right, before.left - w.right) < 1;
      if (touch) out[out.length - 1] += w.parts[0]; else out.push(w.parts[0]);
      out.push(...w.parts.slice(1));
      before = w;
    }
    return out;
  });
}

/* the words of the header and the long columns, before the cuts */
export const allWords = (page: Page): Promise<string[]> => page.evaluate(() => {
  const walk = document.createTreeWalker(document.querySelector('[data-page="0"] .sheet')!, NodeFilter.SHOW_TEXT), out: string[] = [];
  for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) out.push(...(node.data.match(/\S+/g) ?? []));
  return out;
});

/* words that reach over the margins, out of their column, or are cut by the edge of a page */
export const outside = async (page: Page): Promise<string[]> => (await seen(page)).map((w) => w.bad).filter(Boolean);
