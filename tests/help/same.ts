/* Draws a CV, makes its PDF, and compares the two: words, letters and pictures. */
import { expect, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import type { Cv, Lang } from '../../src/cv/types.ts';
import { readWords, show } from './page.ts';
import { difference, half, letters, lettersOf, picture, plain, words } from './pdf.ts';

const sheetPicture = async (page: Page, n: number): Promise<PNG> => half(PNG.sync.read(await page.locator(`[data-page="${n}"] .sheet`).screenshot()));      // with 2 dots for each pixel

export const pdfOf = async (page: Page, cv: Cv, lang: Lang): Promise<Uint8Array> => Buffer.from(await page.evaluate(([c, l]) => window.lab.pdf(c, l), [cv, lang] as const), 'base64');

/* look: the pictures too. A word in the wrong place, or a bracket that faces the wrong way, is small for a page but large for its own spot.
   Spots are compared in Chrome only: Safari's test engine on Windows lifts some Arabic words on the page, not in the PDF */
export async function same(page: Page, cv: Cv, lang: Lang, look = true): Promise<Uint8Array> {
  await show(page, cv, lang);
  const pdf = await pdfOf(page, cv, lang), drawn = (await readWords(page)).map((list) => list.map(plain));
  expect(await words(pdf)).toEqual(drawn);                               // the same words, in the same order, on the same pages
  expect(await letters(pdf)).toEqual(drawn.map(lettersOf));
  const chrome = page.context().browser()!.browserType().name() === 'chromium';
  if (look) for (const n of drawn.keys()) {
    const found = difference(await sheetPicture(page, n), await picture(pdf, n));
    expect(found.page).toBeLessThan(0.003);
    if (chrome) expect(found.spot, `at ${found.at}`).toBeLessThan(0.2);
  }
  return pdf;
}
