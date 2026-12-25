import { expect, test, type Download } from '@playwright/test';
import { words } from '../help/pdf.ts';
import { readFileSync } from 'node:fs';

/* the test page as the owner uses it on a phone */
test.beforeEach(({ page }) => page.goto('/lab.html'));

test('the page changes with the template, the font and the language', async ({ page }) => {
  await expect(page.locator('.sheet')).toHaveAttribute('dir', 'rtl');
  await page.getByLabel('القالب').selectOption({ label: 'عمود ملوّن' });
  await expect(page.locator('.sheet .back.full')).toHaveCount(1);
  await page.getByLabel('لغة السيرة').selectOption({ label: 'الإنجليزية' });
  await expect(page.locator('.sheet')).toHaveAttribute('dir', 'ltr');
  await page.getByLabel('الخط').selectOption('lora');
  await expect(page.locator('.sheet')).toHaveCSS('font-family', /cv-lora/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test('one PDF, and two with one tap', async ({ page }) => {
  const got: Download[] = [];
  page.on('download', (file) => got.push(file));
  await page.getByRole('button', { name: 'تنزيل PDF', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('كيلوبايت');
  await expect.poll(() => got.length).toBe(1);
  expect(got[0].suggestedFilename()).toBe('Mariam-Hassan-CV-Arabic.pdf');
  expect((await words(readFileSync(await got[0].path())))[0].slice(0, 2)).toEqual(['مريم', 'حسن']);
  await page.getByRole('button', { name: 'تنزيل الملفين معاً' }).click();
  await expect.poll(() => got.length).toBe(3);
  expect(got.slice(1).map((x) => x.suggestedFilename())).toEqual(['Mariam-Hassan-CV-Arabic.pdf', 'Mariam-Hassan-CV-English.pdf']);
});

test('a saved word is there after a reload', async ({ page }) => {
  await page.getByLabel('كلمة للتجربة').fill('نخلة');
  await page.getByRole('button', { name: 'حفظ الكلمة' }).click();
  await expect(page.getByText('الكلمة المحفوظة: نخلة')).toBeVisible();
  await page.reload();
  await expect(page.getByText('الكلمة المحفوظة: نخلة')).toBeVisible();
});

test('it says which digits the keyboard sends', async ({ page }) => {
  await page.getByLabel('أرقام من لوحة المفاتيح').fill('٠١2');
  await expect(page.getByText('وصلت: عربية ومعها 0 إلى 9')).toBeVisible();
  await page.getByLabel('أرقام من لوحة المفاتيح').fill('012');
  await expect(page.getByText('وصلت: 0 إلى 9', { exact: true })).toBeVisible();
});

test('the short address works too, as on Cloudflare', async ({ page }) => {
  await page.goto('/lab');
  await expect(page.locator('.sheet')).toHaveCount(1);
});
