import { expect, test, type Page } from '@playwright/test';
import type { Lang } from '../../src/cv/types.ts';
import { lists } from '../../src/lists/index.ts';
import { bullets, E1, longCv, withJob } from '../help/cvs.ts';
import { lab } from '../help/lab.ts';
import { allWords, outside, pageWords, show } from '../help/page.ts';
import cuts from './cuts.json' with { type: 'json' };

const stored = cuts as Record<string, number[][]>;      // where pages start: one file for all browsers

/* nothing is lost or doubled by a cut */
const same = async (page: Page) => expect((await pageWords(page)).flat().sort()).toEqual((await allWords(page)).sort());

for (const lang of [0, 1] as Lang[]) for (const { key } of lists.templates) test(`${key} ${lang}`, async ({ page }) => {
  const cv = { ...longCv(24), look: { template: key, changes: {} } };
  await lab(page); await show(page, cv, lang); await same(page);
  expect(await outside(page)).toEqual([]);
  const all = (await allWords(page)).join(' ');
  for (const x of cv.sections[1].items) expect(all).toContain(x.title[lang]);
  expect(await page.evaluate(() => window.lab.starts())).toEqual(stored[`${key} ${lang}`]);
});

test('one bullet longer than a page', async ({ page }) => {
  await lab(page); await show(page, withJob({ text: [[], bullets('word '.repeat(1800).trim())] }), 1); await same(page);
  expect((await pageWords(page)).flat().filter((w) => w === 'word').length).toBe(1800);
  expect(await outside(page)).toEqual([]);
});

test('a word of 90 letters and a long link wrap', async ({ page }) => {
  await lab(page); await show(page, withJob({ link: `example.com/${'a'.repeat(200)}`, text: [[], bullets('W'.repeat(90))] }), 1);
  expect(await outside(page)).toEqual([]);
});

test('one new line in the list is a new template', async ({ page }) => {
  await lab(page);
  await page.evaluate(() => { window.lab.lists.templates.push({ key: 'new', name: ['جديد', 'New'], values: { columns: 2, sideColour: 'soft', colour: '#0B5A4A' } }); });
  await show(page, { ...E1, look: { template: 'new', changes: {} } }, 1);
  await expect(page.locator('.sheet .back.soft')).toHaveCount(1);
  await same(page);
});

test('a screen reader meets the text once', async ({ page }) => {
  await lab(page); await show(page, longCv(24), 1);
  expect(await page.locator('.pg').count()).toBeGreaterThan(2);
  await expect(page.locator('.pg:not([aria-hidden])')).toHaveCount(1);
});
