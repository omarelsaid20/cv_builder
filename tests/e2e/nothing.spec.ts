import { expect, test } from '@playwright/test';
import { field, files, fresh, press } from '../help/app.ts';

test('nothing from others', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await fresh(page, 'Two columns');
  await page.getByRole('button', { name: 'Personal details' }).first().click();
  await field(page, 'Full name').fill('Sara Adel');
  await field(page, 'Email').fill('sara@example.com');
  await press(page, 'Done');
  const { names } = files(page);
  await press(page, 'Download'); await press(page, 'Download PDF');
  await names().toEqual(['Sara-Adel-CV-English.pdf']);
  expect(asked.length).toBeGreaterThan(5);
  expect(asked.filter((url) => !/^(http:\/\/localhost:4173\/|data:|blob:|about:blank$)/.test(url))).toEqual([]);
  expect(asked.filter((url) => /sara|adel|example/i.test(url))).toEqual([]);
});
