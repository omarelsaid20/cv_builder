import { expect, test, type Locator, type Page } from '@playwright/test';
import { newItem, newSection } from '../../src/cv/make.ts';
import type { Cv, Item, Rich } from '../../src/cv/types.ts';
import { field, fresh, kept, load, press } from '../help/app.ts';
import { E1, E2, HALF, longCv, onlyIn } from '../help/cvs.ts';

const button = (page: Page, name: string | RegExp): Locator => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
const sections = async (page: Page) => (await kept(page))[0].sections;
const kinds = (page: Page) => expect.poll(async () => (await sections(page)).map((s) => s.kind));
const narrow = (page: Page) => page.viewportSize()!.width < 900;

test('what can be added', async ({ page }) => {
  await fresh(page);
  await press(page, 'Add a section');
  await expect(page.getByRole('dialog').locator('.kinds').getByRole('button')).toHaveText(['Certificates and licences', 'Projects', 'Courses', 'Publications', 'Volunteering', 'Awards', 'Memberships', 'References', 'Interests', 'Another section']);
});

test('add and rename', async ({ page }) => {
  await fresh(page);
  await press(page, 'Add a section'); await press(page, 'Projects'); await press(page, 'Done');
  await press(page, 'Options: Work experience'); await press(page, 'Rename');
  await page.keyboard.type('Clinical experience'); await page.keyboard.press('Enter');
  await expect(page.locator('.panel').getByRole('heading', { name: 'Clinical experience' })).toBeVisible();
  await kinds(page).toEqual(['about', 'work', 'education', 'skills', 'languages', 'projects']);
});

test('move with a key', async ({ page }) => {
  await fresh(page);
  await button(page, 'Move: Skills').press('ArrowUp');
  await kinds(page).toEqual(['about', 'work', 'skills', 'education', 'languages']);
  await expect(button(page, 'Move: Skills')).toBeFocused();
  await expect(page.getByText('Skills: 3 of 5')).toBeAttached();
  await button(page, 'Move: Skills').press('ArrowDown');
  await kinds(page).toEqual(['about', 'work', 'education', 'skills', 'languages']);
  await expect(button(page, 'Move: Skills')).toBeFocused();
});

/* from the middle of a handle to a place, in small steps */
async function drag(page: Page, handle: string, to: { x: number; y: number }, finger: boolean) {
  const box = (await button(page, handle).boundingBox())!, from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const at = (n: number) => ({ x: from.x + ((to.x - from.x) * n) / 10, y: from.y + ((to.y - from.y) * n) / 10 });
  if (!finger) {
    await page.mouse.move(from.x, from.y); await page.mouse.down();
    for (let n = 1; n <= 10; n++) await page.mouse.move(at(n).x, at(n).y);
    return page.mouse.up();
  }
  const tools = await page.context().newCDPSession(page);
  await tools.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (let n = 1; n <= 10; n++) await tools.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(n)] });
  await tools.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test('drag', async ({ page }, info) => {
  await fresh(page);
  const handle = button(page, 'Move: Languages'), finger = info.project.name === 'android', scrolled = () => page.locator('.panel').evaluate((x) => x.scrollTop);
  await handle.scrollIntoViewIfNeeded();
  const above = (await button(page, 'Move: Skills').boundingBox())!, before = await scrolled();
  await drag(page, 'Move: Languages', { x: above.x + 20, y: above.y + 10 }, finger);
  await kinds(page).toEqual(['about', 'work', 'education', 'languages', 'skills']);
  expect(await scrolled()).toBe(before);
  /* and back down */
  const below = (await button(page, 'Move: Skills').boundingBox())!;
  await drag(page, 'Move: Languages', { x: below.x + 20, y: below.y + 30 }, finger);
  await kinds(page).toEqual(['about', 'work', 'education', 'skills', 'languages']);
});

test('hide, delete, Undo', async ({ page }) => {
  await fresh(page);
  await press(page, 'Options: Education'); await press(page, 'Hide');
  await press(page, 'Options: Languages'); await press(page, 'Delete');
  await kinds(page).toEqual(['about', 'work', 'education', 'skills']);
  expect((await sections(page))[2].hidden).toBe(true);
  await page.getByRole('status').filter({ hasText: 'Deleted' }).getByRole('button', { name: 'Undo' }).click();
  await kinds(page).toEqual(['about', 'work', 'education', 'skills', 'languages']);
  expect((await sections(page))[2].hidden).toBe(true);
});

test('side column', async ({ page }) => {
  await load(page, E2);
  await press(page, 'Content');
  await press(page, 'Options: Publications'); await press(page, 'To the side column');
  await expect.poll(async () => (await sections(page)).find((s) => s.kind === 'publications')!.side).toBe(true);
  await expect(button(page, 'To the main column')).toBeVisible();
  await load(page, E1);
  await press(page, 'Options: Projects');
  await expect(button(page, 'Rename')).toBeVisible();
  await expect(button(page, 'To the side column')).toHaveCount(0);
});

test('one language', async ({ page }) => {
  const cv = onlyIn(E1, 0);
  await load(page, { ...cv, sections: cv.sections.filter((s) => s.kind !== 'languages') });
  await press(page, 'العربية');
  await expect(button(page, 'تنزيل')).toBeVisible();
  const words = await page.evaluate(() => {
    document.querySelector<HTMLElement>('.lang')!.style.visibility = 'hidden';
    return document.body.innerText + [...document.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' ');
  });
  expect(words).toContain('مهندسة مدنية');
  expect(words).not.toMatch(/English|إنجليزي/);
});

test('what is missing', async ({ page }) => {
  await load(page, HALF);
  await expect(page.getByText('4 parts not in English yet')).toBeVisible();
  await press(page, 'Continue in English');
  await expect(page.getByRole('heading', { name: 'Personal details' })).toBeVisible();
  await field(page, 'Job title').fill('Engineer');
  await press(page, 'Done');
  await expect(page.getByText('3 parts not in English yet')).toBeVisible();
});

test('a changed text', async ({ page }) => {
  await load(page, E1);
  const job = E1.sections.find((s) => s.kind === 'work')!.items[0], mark = page.locator('.panel').getByText('النص الإنجليزي تغيّر', { exact: true });
  await button(page, new RegExp(`^${job.title[1]}`)).click();
  await field(page, 'Job title').fill('Site Manager');
  await press(page, 'Done'); await press(page, 'العربية');
  await expect(mark).toHaveCount(1);
  await page.locator('.row').filter({ hasText: 'النص الإنجليزي تغيّر' }).click();
  await expect(page.getByText('تغيّر النص الإنجليزي. هل النص العربي ما زال صحيحاً؟')).toBeVisible();
  await press(page, 'نعم، صحيح'); await press(page, 'تم');
  await expect(button(page, new RegExp(job.title[0]))).toBeVisible();
  await expect(mark).toHaveCount(0);
});

test('an entry without a title shows its other words in the list', async ({ page }) => {
  const only = (more: Partial<Item>) => newItem(more), text = (...lines: string[]): Rich => lines.map((x) => ({ spans: [{ text: x }] }));
  const cv: Cv = { ...onlyIn(E1, 1), sections: [newSection('own', { name: ['', 'Skills'], items: [only({ text: [[], text('Frontend: React', 'Backend: Node.js')] }), only({ city: ['', 'Cairo'] })] }), newSection('projects', { items: [only({ link: 'example.com/work' })] })] };
  await load(page, cv);
  const rows = page.locator('.panel .row[data-row^="i:"]');
  await expect(rows).toHaveText(['Frontend: React Backend: Node.js', 'Cairo', 'example.com/work']);
  await rows.first().click();
  await expect(field(page, 'Title')).toBeVisible();
});

test('a tap on the page', async ({ page }) => {
  await load(page, E1);
  if (narrow(page)) await press(page, 'Preview');
  await page.locator('.pvw h1').click();
  await expect(field(page, 'Full name')).toHaveValue('Mariam Hassan');
  if (narrow(page)) await press(page, 'Preview');
  await page.mouse.move(2, 2);
  await expect(page.locator('.pvw .hd')).toHaveCSS('background-color', 'rgb(159, 210, 255)');
});

test('an open part on a later page is brought into view', async ({ page }) => {
  await load(page, longCv(24));
  await button(page, /^Job number 20\./).click();
  if (narrow(page)) await press(page, 'Preview');
  await expect.poll(() => page.evaluate(() => {
    const box = document.querySelector('.pv')!.getBoundingClientRect();
    return [...document.querySelectorAll('.pvw .on')].some((x) => {
      const a = x.getBoundingClientRect(), win = x.closest('.win')!.getBoundingClientRect(), top = Math.max(a.top, win.top), bottom = Math.min(a.bottom, win.bottom);
      return bottom - top > 5 && top >= box.top && top < box.bottom - 10;
    });
  })).toBe(true);
});

test('Back', async ({ page }) => {
  await load(page, E1);
  const row = button(page, /^Technical Office Engineer/);
  await row.click();
  await expect(field(page, 'Job title')).toHaveValue('Technical Office Engineer');
  await page.goBack();
  await expect(row).toBeFocused();
});

test('after very many steps the list is still there', async ({ page }) => {
  test.skip(!narrow(page), 'Wide windows show the page beside the form');
  test.setTimeout(90_000);
  await load(page, E1);
  for (let n = 0; n < 30; n++) {                             // a browser remembers 50 steps
    await press(page, 'Preview');
    await page.locator('.pvw h1').click();
    await expect(field(page, 'Full name')).toBeVisible();
  }
  await press(page, 'Download');
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(field(page, 'Full name')).toBeVisible();
  await press(page, 'Your CVs');
  await expect(button(page, 'New CV')).toBeVisible();
});

test('the page was thrown away', async ({ page }) => {
  await fresh(page);
  await press(page, 'Personal details');
  await field(page, 'Full name').fill('Sara Adel');
  await expect.poll(async () => (await kept(page))[0].me.name[1]).toBe('Sara Adel');
  await page.reload();
  await expect(field(page, 'Full name')).toHaveValue('Sara Adel');
});

test('Preview', async ({ page }) => {
  test.skip(!narrow(page), 'Wide windows show the page beside the form');
  await load(page, longCv(24));
  await press(page, 'Preview');
  await expect.poll(() => page.locator('.pvw .pg').count()).toBeGreaterThan(2);
  await expect(page.getByText(`Page 1 of ${await page.locator('.pvw .pg').count()}`)).toBeVisible();
  const wide = async () => (await page.locator('.pvw .pg').first().boundingBox())!.width, before = await wide();
  await press(page, 'Zoom in');
  await expect.poll(async () => (await wide()) / before).toBeGreaterThanOrEqual(1.5);
  await press(page, 'Zoom out');
  await expect.poll(wide).toBe(before);
});

test('the first change of an example makes a copy, and Back never leads to the example', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('region', { name: 'Examples to try' }).getByRole('button', { name: 'Mariam Hassan' }).click();
  await press(page, 'Content');
  await button(page, 'Move: Languages').press('ArrowUp');
  await expect.poll(async () => (await kept(page)).length).toBe(1);
  await button(page, /^Technical Office Engineer/).click();
  await field(page, 'Job title').fill('Planner');
  await page.goBack();
  await expect(button(page, /^Planner/)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('region', { name: 'Your CVs' }).getByRole('listitem')).toHaveCount(1);
  const mine: Cv[] = await kept(page);
  expect(mine.length).toBe(1);
  expect(mine[0].id).not.toBe(E1.id);
});
