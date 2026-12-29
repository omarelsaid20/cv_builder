import { chromium, devices, expect, test, webkit, type Page } from '@playwright/test';
import type { Cv } from '../../src/cv/types.ts';
import { toFile } from '../../src/cv/file.ts';
import { bytes, field, files, fresh, giveFile, kept, load, open, press } from '../help/app.ts';
import { E1, HALF, named, noIds, withJob } from '../help/cvs.ts';
import { words } from '../help/pdf.ts';

const sara = withJob({ title: ['', 'Nurse'], from: '2020-03', now: true });
const box = (page: Page) => page.getByRole('dialog', { name: 'Download your CV' });
const make = (page: Page) => box(page).getByRole('button', { name: 'Download PDF' });
const window = (page: Page) => press(page, 'Download');

test('one language', async ({ page }) => {
  await load(page, sara);
  const { got, names } = files(page);
  await window(page);
  await expect(box(page)).toBeVisible();
  await expect(box(page).getByRole('checkbox')).toHaveCount(0);
  await make(page).click();
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  expect((await words(await bytes(got[0])))[0].slice(0, 2)).toEqual(['Sara', 'Adel']);
  await expect(make(page)).toBeEnabled();                    // the window stays open
  await press(page, 'Close');
  await expect(box(page)).toHaveCount(0);
});

test('two languages', async ({ page }) => {
  await load(page, HALF);
  const { got, names } = files(page);
  await window(page);
  await expect(box(page).getByRole('checkbox', { name: 'The English CV' })).toBeChecked();
  await expect(box(page).getByText('4 parts not written', { exact: true })).toBeVisible();
  await make(page).click();
  await names().toEqual(['Mariam-Hassan-CV-Arabic.pdf', 'Mariam-Hassan-CV-English.pdf']);
  got.length = 0;
  await box(page).getByRole('checkbox', { name: 'The Arabic CV' }).uncheck();
  await make(page).click();
  await names().toEqual(['Mariam-Hassan-CV-English.pdf']);
  await box(page).getByRole('checkbox', { name: 'The English CV' }).uncheck();
  await expect(make(page)).toBeDisabled();
});

test('a language that is not written yet, and an empty CV', async ({ page }) => {
  await load(page, sara); await press(page, 'العربية'); await press(page, 'تنزيل');
  const all = page.getByRole('dialog');
  await expect(all.getByRole('checkbox', { name: 'السيرة بالعربية' })).toBeDisabled();
  await expect(all.getByText('غير مكتوبة بعد')).toBeVisible();
  const { names } = files(page);
  await all.getByRole('button', { name: 'تنزيل PDF' }).click();
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  await page.keyboard.press('Escape'); await press(page, 'English');
  await load(page, named('', '')); await window(page);
  await expect(box(page).getByText('Not written yet')).toBeVisible();
  await expect(make(page)).toBeDisabled();
});

/* a small CV by hand, in the language of the screen */
const TEXT = {
  ar: { me: 'البيانات الشخصية', name: 'الاسم الكامل', job: 'المسمى الوظيفي', done: 'تم', person: 'سارة عادل', work: 'ممرضة' },
  en: { me: 'Personal details', name: 'Full name', job: 'Job title', done: 'Done', person: 'Sara Adel', work: 'Nurse' }
};
async function write(page: Page, lang: 'ar' | 'en', first: boolean) {
  const t = TEXT[lang];
  await page.getByRole('button', { name: t.me }).first().click();
  await field(page, t.name).fill(t.person);
  if (first) await field(page, lang === 'ar' ? 'الهاتف' : 'Phone').fill('0100 555 0134');
  await press(page, t.done);
  if (first) await press(page, lang === 'ar' ? 'إضافة وظيفة' : 'Add a job');
  else await page.locator('[data-row^="i:"]').first().click();
  await field(page, t.job).fill(t.work);
  if (first) {
    const [from, month, year, now] = lang === 'ar' ? ['من', 'الشهر', 'السنة', 'حتى الآن'] : ['From', 'Month', 'Year', 'Still here'];
    await field(page, `${from} ${month}`).selectOption('03'); await field(page, `${from} ${year}`).selectOption('2020');
    await page.getByRole('checkbox', { name: now }).check();
  }
  await press(page, t.done);
}

test('Arabic first, English first', async ({ page }) => {
  await fresh(page); await press(page, 'العربية');
  await write(page, 'ar', true); await press(page, 'English'); await write(page, 'en', false);
  await expect.poll(async () => (await kept(page))[0].sections.find((s) => s.kind === 'work')!.items[0].title).toEqual(['ممرضة', 'Nurse']);
  await fresh(page);
  await write(page, 'en', true); await press(page, 'العربية'); await write(page, 'ar', false);
  await expect.poll(async () => (await kept(page)).map((cv) => cv.sections.find((s) => s.kind === 'work')!.items[0].title)).toEqual([['ممرضة', 'Nurse'], ['ممرضة', 'Nurse']]);
  const [a, b] = await kept(page);
  expect(noIds(a)).toEqual(noIds(b));
  expect(a.me.phone).toBe('0100 555 0134');
});

const PART = /assets\/pdf-[^/]+\.js/;      // the file with the part that makes PDFs

test('while it is made', async ({ page }) => {
  let free = () => {};
  const wait = new Promise<void>((done) => { free = done; });
  await page.route(PART, async (route) => { await wait; await route.continue(); });
  await load(page, sara); const { names } = files(page);
  await window(page); await make(page).click();
  const busy = box(page).getByRole('button', { name: 'Making your file' });
  await expect(busy).toBeVisible(); await expect(busy).toBeDisabled();
  free();
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  await expect(make(page)).toBeEnabled();
});

test('when it fails', async ({ page }) => {
  await page.route(PART, (route) => route.abort());
  await load(page, sara); const { names } = files(page);
  await window(page); await make(page).click();
  await expect(box(page).getByText('The file was not made')).toBeVisible();
  await page.unroute(PART);
  await box(page).getByRole('button', { name: 'Try again' }).click();
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  await expect(box(page).getByText('The file was not made')).toHaveCount(0);
});

test('a web page in the place of a font is not kept', async ({ page }) => {
  const other = { ...sara, look: { template: 'clear', changes: { fontEn: 'merri' } } };
  await page.route(/merriweather.*\.woff/, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Hello</h1>' }));
  await load(page, other); await window(page); await make(page).click();
  await expect(box(page).getByRole('alert')).toBeVisible();
  await page.unroute(/merriweather.*\.woff/);
  const { names } = files(page);
  await box(page).getByRole('button', { name: 'Try again' }).click();
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
});

test('a font that is missing without internet', async ({ page }) => {
  await load(page, sara); await window(page);
  const { names } = files(page);
  await page.route(/\.woff/, (route) => route.abort());
  await page.route(PART, (route) => route.continue());
  await make(page).click();                                  // the page has loaded its fonts already
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  await page.unroute(/\.woff/);
  await page.route(/\.woff/, (route) => route.abort());
  await load(page, { ...sara, look: { template: 'clear', changes: { fontEn: 'merri' } } }); await window(page);
  await make(page).click();
  await expect(box(page).getByText('This font needs the internet the first time')).toBeVisible();
  await page.unroute(/\.woff/);
  await box(page).getByRole('button', { name: 'Try again' }).click();
  await names().toHaveLength(2);
});

test('phone to computer', async ({ baseURL }, info) => {
  test.skip(info.project.name !== 'chrome', 'It opens its own two browsers');
  test.slow();
  const cv: Cv = { ...E1, look: { template: 'colour', changes: { text: 11 } } };
  const [phone, computer] = await Promise.all([webkit.launch(), chromium.launch()]);
  try {
    const a = await (await phone.newContext({ ...devices['iPhone 14'], baseURL, locale: 'en-US' })).newPage(), first = files(a);
    await load(a, cv); await window(a);
    await box(a).getByRole('checkbox', { name: 'The Arabic CV' }).uncheck();
    await make(a).click(); await first.names().toEqual(['Mariam-Hassan-CV-English.pdf']);
    await box(a).getByRole('button', { name: 'Save a file to edit later' }).click();
    await first.names().toEqual(['Mariam-Hassan-CV-English.pdf', 'Mariam-Hassan-CV-for-editing.json']);

    const b = await (await computer.newContext({ ...devices['Desktop Chrome'], baseURL, locale: 'en-US' })).newPage(), second = files(b);
    await open(b); await giveFile(b, 'mine.json', new TextDecoder().decode(await bytes(first.got[1]))); await window(b);
    await box(b).getByRole('checkbox', { name: 'The Arabic CV' }).uncheck();
    await make(b).click(); await second.names().toEqual(['Mariam-Hassan-CV-English.pdf']);
    expect(await words(await bytes(second.got[0]))).toEqual(await words(await bytes(first.got[0])));
  } finally { await Promise.all([phone.close(), computer.close()]); }
});

test('Safari forgets', async ({ page }, info) => {
  await load(page, sara); await window(page);
  await expect(box(page).getByText('Your CV is saved on this device only.')).toBeVisible();
  await expect(box(page).getByText(/^Safari can delete your CV/)).toHaveCount(info.project.name === 'safari' || info.project.name === 'iphone' ? 1 : 0);
});

test('a browser that does not keep CVs', async ({ page }) => {
  await page.addInitScript(() => { IDBFactory.prototype.open = () => { throw new Error('no'); }; });
  const note = 'This browser will not keep your CV. Save a file before you close it.';
  await open(page); await expect(page.getByText(note)).toBeVisible();
  await giveFile(page, 'cv.json', toFile(sara));
  await page.getByRole('button', { name: 'Download', exact: true }).waitFor(); await expect(page.getByText(note)).toBeVisible();
  await window(page); await expect(box(page).getByText(note)).toBeVisible();
});

test('the Back button closes the window', async ({ page }) => {
  await load(page, sara); await window(page); await expect(box(page)).toBeVisible();
  await page.goBack();
  await expect(box(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
});
