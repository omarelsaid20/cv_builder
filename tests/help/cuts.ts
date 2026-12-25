/* Writes tests/pdf/cuts.json: where the pages of a long CV start, in every template. Only after a change that is meant to move them.
   npm run build:test, then: node tools/serve.ts dist-test --port 4173, and beside it: node tests/help/cuts.ts */
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import type { Lang } from '../../src/cv/types.ts';
import { lists } from '../../src/lists/index.ts';
import { longCv } from './cvs.ts';
import { lab } from './lab.ts';
import { show } from './page.ts';

const browser = await chromium.launch(), page = await browser.newPage({ baseURL: 'http://localhost:4173' }), out: string[] = [];
await lab(page);
for (const lang of [0, 1] as Lang[]) for (const { key } of lists.templates) {
  await show(page, { ...longCv(24), look: { template: key, changes: {} } }, lang);
  out.push(`  "${key} ${lang}": ${JSON.stringify(await page.evaluate(() => window.lab.starts()))}`);
}
writeFileSync('tests/pdf/cuts.json', `{\n${out.join(',\n')}\n}\n`);
await browser.close();
