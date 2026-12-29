import { chromium, expect, test, type JSHandle, type Page } from '@playwright/test';
import type { App } from '../../src/state/app.ts';
import { E1, E2, longCv } from '../help/cvs.ts';
import { lab } from '../help/lab.ts';

const start = async (page: Page): Promise<JSHandle<App>> => { await lab(page); return page.evaluateHandle(() => window.lab.app()); };
const name = (app: JSHandle<App>) => app.evaluate((a) => a.get().open!.now.me.name[1]);

test('two windows', async ({ page, context }) => {
  const one = await start(page), id = await one.evaluate(async (a) => { const id = a.create('clear'); await a.settled(); a.openCv(id); return id; });
  const two = await start(await context.newPage());
  await two.evaluate((a, id) => a.openCv(id), id);
  await one.evaluate((a) => a.change((cv) => ({ ...cv, me: { ...cv.me, name: ['', 'Sara'] } })));
  await expect.poll(() => name(two)).toBe('Sara');
  await two.evaluate((a) => a.undo());
  expect(await name(two)).toBe('');
  await expect.poll(() => name(one)).toBe('');
});

test('after closing the browser', async ({ baseURL }, info) => {
  test.skip(info.project.name !== 'chrome');
  const open = async () => { const context = await chromium.launchPersistentContext(info.outputPath('profile'), { baseURL }), app = await start(context.pages()[0]); return { context, app }; };
  const first = await open(), before = await first.app.evaluate(async (a, cvs) => { for (const cv of cvs) a.add(cv); await a.settled(); return a.get().saved; }, [E1, E2, longCv(24)]);
  await first.context.close();
  const second = await open(), after = await second.app.evaluate((a) => a.get().saved);
  await second.context.close();
  expect(after.length).toBe(3);
  expect(after).toEqual(before);
});

test('a browser that refuses to save', async ({ page }) => {
  await page.addInitScript(() => { IDBFactory.prototype.open = () => { throw new DOMException('no', 'SecurityError'); }; });
  const app = await start(page);
  expect(await app.evaluate((a) => { a.create('clear'); const { kept, saved } = a.get(); return [kept, saved.length]; })).toEqual([false, 1]);
});
