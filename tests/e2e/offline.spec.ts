import { spawn, type ChildProcess } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { bytes, field, files, fresh, load, open, press } from '../help/app.ts';
import { E1 } from '../help/cvs.ts';
import { words } from '../help/pdf.ts';

test.use({ serviceWorkers: 'allow' });
test.beforeEach(({}, info) => test.skip(info.project.name !== 'chrome', 'Only this one can be cut off from the internet with its kept files'));

/* the screens and the part that makes PDFs are kept */
const kept = (page: Page) => page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
const drawn = (page: Page) => expect.poll(() => page.locator('.small .sheet').evaluateAll((all) => all.length > 1 && all.every((x) => getComputedStyle(x).visibility === 'visible'))).toBe(true);

test('works without internet', async ({ page, context }) => {
  await open(page); await drawn(page); await kept(page);
  await context.setOffline(true);
  await page.reload();
  expect(await page.evaluate(() => fetch('/licences.txt').then(() => 'there', () => 'cut off'))).toBe('cut off');
  await fresh(page);
  await page.getByRole('button', { name: 'Personal details' }).first().click();
  await field(page, 'Full name').fill('Sara Adel');
  await press(page, 'Done');
  const { got, names } = files(page);
  await press(page, 'Download'); await press(page, 'Download PDF');
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  expect((await words(await bytes(got[0])))[0].slice(0, 2)).toEqual(['Sara', 'Adel']);
});

test('the fonts of the other language are kept too', async ({ page, context }) => {
  await open(page); await kept(page);
  await load(page, { ...E1, look: { template: 'clear', changes: { fontAr: 'naskh' } } });
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('cv-fonts')).keys()).filter((x) => x.url.includes('noto-naskh-arabic-arabic')).length), { timeout: 15_000 }).toBe(2);
  await context.setOffline(true);
  await press(page, 'Download');
  const { names } = files(page);
  await press(page, 'Download PDF');
  await names().toEqual(['Mariam-Hassan-CV-Arabic.pdf', 'Mariam-Hassan-CV-English.pdf']);
});

/* on a phone Content shows no page, so nothing there has asked for the fonts of the CV */
test('a phone that never opened Preview', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page); await kept(page);
  await load(page, { ...E1, look: { template: 'clear', changes: { fontAr: 'naskh', fontEn: 'merri' } } });
  const font = (name: string) => expect.poll(() => page.evaluate(async (name) => (await (await caches.open('cv-fonts')).keys()).filter((x) => x.url.includes(name)).length, name), { timeout: 15_000 });
  await font('noto-naskh-arabic-arabic').toBe(2); await font('merriweather-latin-').toBe(2);
  await context.setOffline(true);
  const { names } = files(page);
  await press(page, 'Download'); await press(page, 'Download PDF');
  await names().toEqual(['Mariam-Hassan-CV-Arabic.pdf', 'Mariam-Hassan-CV-English.pdf']);
});

test.describe('a new version', () => {
  test.describe.configure({ mode: 'default' });              // one after the other: they use the same port
  const PORT = 4174, home = `http://localhost:${PORT}/`;
  let folder = '', server: ChildProcess;

  test.beforeEach(async () => {
    folder = mkdtempSync(join(tmpdir(), 'cv-version-'));
    cpSync('dist-test', folder, { recursive: true });
    server = spawn(process.execPath, ['tools/serve.ts', folder, '--port', String(PORT)], { stdio: 'ignore' });
    await expect.poll(() => fetch(home).then((x) => x.ok, () => false)).toBe(true);
  });
  test.afterEach(async () => {
    if (!folder) return;                                     // skipped
    server.kill();
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    folder = '';
  });

  function replace() {
    const page = join(folder, 'index.html'), worker = join(folder, 'sw.js'), before = readFileSync(worker, 'utf8');
    const after = before.replace(/(\{url:"index\.html",revision:")[^"]+|(\{revision:")[^"]+(",url:"index\.html")/, (_, a, b, c) => (a ? `${a}2` : `${b}2${c}`));
    expect(after).not.toBe(before);
    writeFileSync(page, readFileSync(page, 'utf8').replace('<html ', '<html data-version="2" '));
    writeFileSync(worker, after);
  }
  const visit = async (browser: Browser) => {
    const context = await browser.newContext({ locale: 'en-US', serviceWorkers: 'allow' }), page = await context.newPage();
    await page.goto(home); await kept(page);
    await page.reload();                                     // from here on the kept files answer
    await page.getByRole('button', { name: 'New CV', exact: true }).waitFor();
    return { context, page };
  };
  const version = (page: Page) => page.locator('html').getAttribute('data-version');
  /* the browser looks for a new version, and has it */
  const look = (page: Page) => page.evaluate(async () => {
    const all = (await navigator.serviceWorker.getRegistration())!;
    await all.update();
    for (let n = 0; n < 100 && !all.waiting; n++) await new Promise((done) => setTimeout(done, 50));
    return !!all.waiting;
  });

  test('comes by itself to a page that nobody has touched', async ({ browser }) => {
    const { context, page } = await visit(browser);
    replace();
    await page.reload();
    await expect.poll(() => version(page)).toBe('2');
    await context.close();
  });

  test('waits for the next visit when somebody is busy, also in another window', async ({ browser }) => {
    const { context, page } = await visit(browser), other = await context.newPage();
    await page.keyboard.press('Tab');
    await other.goto(home); await other.getByRole('button', { name: 'New CV', exact: true }).waitFor();
    replace();
    expect(await look(page)).toBe(true);
    await page.waitForTimeout(10_000);
    expect([await version(page), await version(other)]).toEqual([null, null]);
    await page.close();
    await other.reload();
    await expect.poll(() => version(other)).toBe('2');
    await context.close();
  });
});
