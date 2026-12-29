import { expect, test, type Page } from '@playwright/test';
import { valuesOf } from '../../src/cv/look.ts';
import { lists } from '../../src/lists/index.ts';
import { fresh, kept, load, open, press } from '../help/app.ts';
import { E1, named } from '../help/cvs.ts';

const narrow = (page: Page) => page.viewportSize()!.width < 900;
const look = async (page: Page) => (await kept(page))[0].look, values = async (page: Page) => valuesOf(await look(page));
const choice = (page: Page, row: string, name: string) => page.getByRole('group', { name: row, exact: true }).getByRole('button', { name, exact: true });

/* on a phone only one group is seen at a time */
async function group(page: Page, name: string) { if (narrow(page)) await press(page, name); }
async function design(page: Page, cv = E1) { await load(page, cv); await press(page, 'Design'); }

test('every choice changes the page', async ({ page }, info) => {
  test.skip(info.project.name !== 'chrome', 'One browser is enough: the pages themselves are tested in all');
  test.slow();
  await design(page);
  const picture = () => page.locator('.pvw .pg').first().screenshot({ animations: 'disabled' });
  async function choose(row: string, key: keyof ReturnType<typeof valuesOf>, value: string | number, name: string) {
    await page.waitForTimeout(150);
    const button = choice(page, row, name), was = await picture();
    if (await button.getAttribute('aria-pressed') === 'true') return;
    await button.click();
    await expect.poll(async () => (await values(page))[key], `${row}: ${name}`).toBe(value);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await picture()).equals(was), `${row}: ${name} changes the page`).toBe(false);
  }
  for (const c of [...lists.titles, lists.titles[0]]) await choose('Section titles', 'titles', c.value, c.name[1]);
  for (const columns of [1, 2]) {
    await choose('Columns', 'columns', columns, columns === 1 ? 'One' : 'Two');
    for (const row of lists.layout) if (row.key !== 'columns' && (row.columns ?? 1) === columns) for (const c of [...row.choices, row.choices[0]]) await choose(row.name[1], row.key, c.value, c.name[1]);
  }
});

test('limits', async ({ page }) => {
  await design(page); await group(page, 'Size and spacing');
  const step = page.getByRole('group', { name: 'Text size', exact: true }), more = page.getByRole('button', { name: 'Text size: More' });
  for (let n = 0; n < 5; n++) await more.click();
  await expect(step.locator('output')).toHaveText('13');
  await expect(more).toBeDisabled();
  await press(page, 'Text size: Less');
  await expect.poll(async () => (await look(page)).changes).toEqual({ text: 12.5 });
});

test('a new template', async ({ page }) => {
  await design(page);
  await group(page, 'Font'); await press(page, 'Lora');
  await group(page, 'Size and spacing'); await press(page, 'Text size: More');
  await group(page, 'Colour'); await press(page, 'Teal');
  const mine = { fontEn: 'lora', text: 11, colour: '#0B6E75' };
  await expect.poll(async () => (await look(page)).changes).toEqual(mine);
  const before = (await kept(page))[0];
  await group(page, 'Template'); await press(page, 'Top band');
  await expect.poll(() => values(page)).toMatchObject({ head: 'band', ...mine });
  await press(page, 'Undo');
  await expect.poll(async () => (await kept(page))[0]).toEqual(before);
  await group(page, 'Font');
  await press(page, 'Back to the template');
  await expect.poll(async () => (await look(page)).changes).toEqual({});
  await expect(page.getByRole('button', { name: 'Back to the template' })).toHaveCount(0);
});

test('fonts load after a tap, and a font without internet', async ({ page }) => {
  const files: string[] = [];
  page.on('request', (r) => { const name = r.url().match(/(lora|merriweather)-[a-z-]+\d+-[a-z]+/)?.[0]; if (name) files.push(name); });
  await design(page); await group(page, 'Font');
  await expect(page.getByRole('button', { name: 'Lora', exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  expect(files).toEqual([]);
  await press(page, 'Lora');
  await expect.poll(async () => (await values(page)).fontEn).toBe('lora');
  expect([...new Set(files)].sort()).toEqual(['lora-latin-400-normal', 'lora-latin-700-normal']);

  await page.context().setOffline(true);
  await press(page, 'Merriweather');
  await expect(page.getByText('This font needs the internet the first time')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lora', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect((await values(page)).fontEn).toBe('lora');
});

test('another font for the name and the titles', async ({ page }) => {
  await design(page); await group(page, 'Font');
  await choice(page, 'Font', 'Name and titles').click();
  await expect(page.getByRole('button', { name: 'Same as the text' })).toHaveAttribute('aria-pressed', 'true');
  await press(page, 'Lora');
  await expect.poll(async () => (await look(page)).changes).toEqual({ headFontEn: 'lora' });
  await press(page, 'Same as the text');
  await expect.poll(async () => (await values(page)).headFontEn).toBe('');
});

test('titles in the margin', async ({ page }) => {
  await design(page);
  const margin = page.getByRole('button', { name: 'In the margin', exact: true });
  await group(page, 'Section titles'); await expect(margin).toBeVisible();
  await group(page, 'Layout'); await choice(page, 'Columns', 'Two').click();
  await expect(choice(page, 'Side column', 'Right')).toBeVisible();
  await group(page, 'Section titles');
  await expect(page.getByRole('button', { name: 'Line above', exact: true })).toBeVisible();
  await expect(margin).toHaveCount(0);
});

test('the small pictures of an empty CV show the example', async ({ page }) => {
  await fresh(page); await press(page, 'Design');
  await expect(page.locator('.tpls .small').first()).toContainText('Mariam Hassan');
  await load(page, named('سارة عادل', 'Sara Adel')); await press(page, 'Design');
  await expect(page.locator('.tpls .small').first()).toContainText('Sara Adel');
});

test('a small picture shows what a press gives', async ({ page }) => {
  await design(page, { ...E1, look: { template: 'clear', changes: { titles: 'box', colour: '#0B6E75' } } });
  const classic = page.getByRole('button', { name: 'Classic', exact: true }).locator('.sheet');
  await expect(classic.locator('.t-mid').first()).toHaveCSS('color', 'rgb(11, 110, 117)');
  await expect(classic.locator('.t-box')).toHaveCount(0);
});

/* the styles of the screens must not reach into the pictures */
test('the small pictures are drawn like the page', async ({ page }) => {
  const wrong = () => page.locator('.small .sheet').evaluateAll((all) => all.flatMap((sheet) => [['h1:not(.no)', '--nz'], ['h2', '--hz'], ['.job', '--jz']].flatMap(([part, size]) => [...sheet.querySelectorAll(part)].filter((x) => Math.abs(parseFloat(getComputedStyle(x).fontSize) - parseFloat(getComputedStyle(sheet).getPropertyValue(size))) > 0.1).map((x) => `${x.tagName} ${getComputedStyle(x).fontSize}`))));
  await open(page); await press(page, 'New CV'); await page.locator('.small .sheet').nth(3).waitFor();
  expect(await wrong()).toEqual([]);
  await load(page, E1); await press(page, 'Design'); await page.locator('.small .sheet').first().waitFor();
  expect(await wrong()).toEqual([]);
});
