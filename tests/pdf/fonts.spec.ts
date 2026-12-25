import { expect, test } from '@playwright/test';
import { E2 } from '../help/cvs.ts';
import { lab } from '../help/lab.ts';

test('the page draws with our files', async ({ page }) => {
  await lab(page);
  expect(await page.evaluate((cv) => window.lab.fonts(cv, 0), E2)).toEqual(['cv-cairo 400', 'cv-cairo 700']);
});

test('nothing comes from another address', async ({ page }) => {
  const urls: string[] = []; page.on('request', (r) => urls.push(r.url()));
  await lab(page);
  await page.evaluate((cv) => window.lab.fonts(cv, 0), E2);
  expect(urls.length).toBeGreaterThan(4);
  expect(urls.filter((u) => !u.startsWith('http://localhost:4173/') && !/^(data|blob):/.test(u))).toEqual([]);
});
