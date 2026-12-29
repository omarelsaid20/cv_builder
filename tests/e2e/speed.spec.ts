/* A normal phone on slow internet. Run it alone: npx playwright test tests/e2e/speed.spec.ts --workers=1 */
import { expect, test, type Page } from '@playwright/test';
import type { Cv, Lang } from '../../src/cv/types.ts';
import { field, load, press } from '../help/app.ts';
import { E1, E2, longCv, onlyIn } from '../help/cvs.ts';
import { lab } from '../help/lab.ts';
import { speak } from '../help/walk.ts';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'android', 'Only one browser can be slowed down, and it is measured as a phone'));

/* 150 ms, 1.6 Mbit/s, a processor 4 times slower */
async function slow(page: Page) {
  const tools = await page.context().newCDPSession(page);
  await tools.send('Network.enable');
  await tools.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 });
  await tools.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}
const say = (what: string, ms: number) => { test.info().annotations.push({ type: 'speed', description: `${what}: ${Math.round(ms)}` }); console.log(`      ${what}: ${Math.round(ms)}`); };

/* the longest time from a key or a tap to the next picture of the screen */
const watch = (page: Page) => page.evaluate(() => {
  const all: number[] = [];
  Object.assign(window, { answers: all });
  new PerformanceObserver((list) => { for (const x of list.getEntries()) all.push(x.duration); }).observe({ type: 'event', durationThreshold: 16 } as PerformanceObserverInit);
});
const longest = async (page: Page) => { await page.waitForTimeout(500); return page.evaluate(() => Math.max(0, ...(window as unknown as { answers: number[] }).answers)); };

test.describe('first visit', () => {
  test.use({ serviceWorkers: 'allow' });      // a real visitor also gets the files for later without internet. The other tests do without, which is slower
  test('first screen', async ({ page }) => {
    await slow(page);
    await page.goto('/');
    await expect.poll(() => page.locator('.small .sheet').evaluateAll((all) => all.length > 0 && all.every((x) => getComputedStyle(x).visibility === 'visible')), { timeout: 20_000 }).toBe(true);
    await page.waitForTimeout(500);
    const { paint, what, shift } = await page.evaluate(() => new Promise<{ paint: number; what: string; shift: number }>((done) => {
      let paint = 0, what = '', shift = 0;
      new PerformanceObserver((list) => { for (const x of list.getEntries() as (PerformanceEntry & { element?: Element })[]) { paint = x.startTime; what = x.element?.outerHTML.slice(0, 60) ?? ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => { for (const x of list.getEntries() as (PerformanceEntry & { value: number })[]) shift += x.value; }).observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => done({ paint, what, shift }), 300);
    }));
    say(`largest part, ${what}`, paint); say('layout shift, in thousandths', shift * 1000);
    expect(paint).toBeGreaterThan(0); expect(paint).toBeLessThanOrEqual(2500);
    expect(shift).toBeLessThanOrEqual(0.1);
  });
});

test('typing', async ({ page }) => {
  await load(page, longCv(24)); await page.locator('[data-row="me"]').click(); await field(page, 'Full name').fill('');
  await slow(page); await watch(page);
  await field(page, 'Full name').click();
  await page.keyboard.type('Mariam Hassan Abdelrahman Aly S', { delay: 120 });
  const time = await longest(page);
  say('longest answer to a key', time);
  expect(time).toBeLessThanOrEqual(200);
});

const CVS: [string, Cv, Lang][] = [['example 1 in Arabic', E1, 0], ['example 2 in English', E2, 1], ['24 jobs in English', longCv(24), 1], ['24 jobs in Arabic', longCv(24), 0]];
for (const [name, cv, lang] of CVS) test(`the PDF of ${name}`, async ({ page }) => {
  test.slow();
  await load(page, onlyIn(cv, lang)); await speak(page, lang);
  await slow(page);
  const times: number[] = [];
  await press(page, lang ? 'Download' : 'تنزيل');
  const button = page.getByRole('dialog').getByRole('button', { name: lang ? 'Download PDF' : 'تنزيل PDF' });
  for (let n = 0; n < 2; n++) {
    const file = page.waitForEvent('download'), start = performance.now();
    await button.tap(); await file;
    times.push(performance.now() - start);
    await expect(button).toBeEnabled();
  }
  say(`${name}, first`, times[0]); say(`${name}, again`, times[1]);
  expect(Math.max(...times)).toBeLessThanOrEqual(5000);
});

test('the list', async ({ page }) => {
  await lab(page);
  await page.evaluate(async (cvs) => {
    const app = await window.lab.app(), box = Object.assign(document.createElement('canvas'), { width: 480, height: 480 }), pen = box.getContext('2d')!;
    for (const cv of cvs) {                  // a photo as big as a real one, and every one different
      for (let x = 0; x < 480; x += 6) for (let y = 0; y < 480; y += 6) { pen.fillStyle = `hsl(${Math.random() * 60} 60% ${30 + Math.random() * 50}%)`; pen.fillRect(x, y, 6, 6); }
      app.add({ ...cv, me: { ...cv.me, photo: box.toDataURL('image/jpeg', 0.85) } });
    }
    await app.settled();
  }, Array.from({ length: 30 }, (_, n) => (n % 2 ? E1 : E2)));
  await page.goto('/');
  await expect(page.locator('.shelf ul').first().locator('li')).toHaveCount(30);
  await slow(page); await watch(page);
  await page.locator('.shelf .sheetb').nth(2).tap();
  await page.locator('.cards').waitFor();
  const time = await longest(page);
  say('answer to a tap', time);
  expect(time).toBeLessThanOrEqual(200);
});
