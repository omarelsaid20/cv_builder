import { expect, test, type Page } from '@playwright/test';
import { E1, E2 } from '../help/cvs.ts';
import { fresh, giveFile, kept, load, open, press } from '../help/app.ts';

const FACEBOOK = 'Mozilla/5.0 (Linux; Android 14; SM-S911B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.6422.165 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/466.0.0.54.109;]';
const OPEN_IN = 'Open this page in Safari or Chrome. Your CV cannot be saved here.';
const mine = (page: Page) => page.getByRole('region', { name: 'Your CVs' }).getByRole('listitem').locator('b.who');

test('2 taps', async ({ page }) => {
  await open(page);
  await press(page, 'New CV');
  await press(page, 'Clear');
  await expect(page.getByRole('heading', { name: 'Work experience' }).first()).toBeVisible();
});

test.describe(() => {
  test.use({ locale: 'ar-EG' });
  test('a device in Arabic', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('dir', 'rtl');
    await expect(html).toHaveAttribute('lang', 'ar');
    await expect(page.getByRole('button', { name: 'سيرة جديدة', exact: true })).toBeVisible();
    await press(page, 'English');
    await expect(html).toHaveAttribute('dir', 'ltr');
    await page.reload();
    await expect(html).toHaveAttribute('dir', 'ltr');
    await expect(html).toHaveAttribute('lang', 'en');
  });
});

test('copy, delete, Undo', async ({ page }) => {
  test.slow();
  await load(page, E2); await load(page, E1); await open(page);
  await press(page, 'Copy: Mariam Hassan');
  const before = ['Mariam Hassan', 'Mariam Hassan', 'Karim Salem'];
  await expect(mine(page)).toHaveText(before);
  await press(page, 'Delete: Karim Salem');
  await expect(mine(page)).toHaveText(before.slice(0, 2));
  await page.waitForTimeout(8000);
  await expect(page.getByText('Deleted')).toBeVisible();
  expect((await kept(page)).length).toBe(2);
  await press(page, 'Undo');
  await expect(mine(page)).toHaveText(before);
  await expect.poll(async () => (await kept(page)).map((cv) => cv.me.name[1])).toEqual(before);
});

test('a wrong file', async ({ page }) => {
  await open(page);
  await giveFile(page, 'cv.json', 'hello');
  await expect(page.getByText('This file is not a saved CV')).toBeVisible();
  expect(await kept(page)).toEqual([]);
});

test('Back and reload', async ({ page }) => {
  await fresh(page);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
  await page.goBack();
  await expect(mine(page)).toHaveText(['No name yet']);
});

test('Back from the templates leads to the list, and an example opens as an example', async ({ page }) => {
  await open(page);
  await press(page, 'New CV');
  await expect(page.getByRole('heading', { name: 'Choose a template' })).toBeFocused();
  await press(page, 'Back');
  await expect(page.getByRole('button', { name: 'New CV', exact: true })).toBeVisible();
  await page.getByRole('region', { name: 'Examples to try' }).getByRole('button', { name: 'Karim Salem' }).click();
  await expect(page.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
  expect(await kept(page)).toEqual([]);
});

test.describe(() => {
  test.use({ userAgent: FACEBOOK });
  test('inside Facebook', async ({ page }) => {
    await open(page);
    await expect(page.getByText(OPEN_IN)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy the link', exact: true })).toBeVisible();
  });
});

test('not inside an app', async ({ page }) => {
  await open(page);
  await expect(page.getByText(OPEN_IN)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Copy the link' })).toHaveCount(0);
});

test('a broken CV', async ({ page }) => {
  await load(page, E1);
  await page.evaluate((me) => new Promise<void>((done, fail) => {
    const ask = indexedDB.open('cvs');
    ask.onsuccess = () => { const work = ask.result.transaction('cvs', 'readwrite'); work.objectStore('cvs').put({ id: 'broken', order: 99, version: 1, cv: { id: 'broken', me } }); work.oncomplete = () => { ask.result.close(); done(); }; work.onerror = () => fail(work.error); };
  }), E2.me);
  await open(page);
  await page.getByRole('button', { name: 'Karim Salem' }).first().click();
  await expect(page.getByText('This screen did not open. Your CV is still saved.')).toBeVisible();
  await press(page, 'Your CVs');
  await expect(mine(page)).toHaveText(['Mariam Hassan', 'Karim Salem']);
});

test('nothing is loaded from others, and nothing is wrong in the console', async ({ page }) => {
  const from: string[] = [], bad: string[] = [];
  page.on('request', (r) => from.push(new URL(r.url()).origin)); page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) bad.push(m.text()); }); page.on('pageerror', (e) => bad.push(String(e)));
  await fresh(page);      // Safari does not know "interactive-widget", and says so
  expect([...new Set(from)].filter((x) => x !== 'http://localhost:4173' && x !== 'null')).toEqual([]);
  expect(bad).toEqual([]);
});
