import { expect, test } from '@playwright/test';
import { newItem, newSection } from '../../src/cv/make.ts';
import type { Lang } from '../../src/cv/types.ts';
import { lists } from '../../src/lists/index.ts';
import { bullets, E1, E2, longCv, named, withJob } from '../help/cvs.ts';
import { lab } from '../help/lab.ts';
import { about, links } from '../help/pdf.ts';
import { pdfOf, same } from '../help/same.ts';

test.use({ deviceScaleFactor: 2 });

const cvs = { engineer: E1, doctor: E2, long: longCv(24) };

/* Safari's test engine on Windows draws Noto Naskh Arabic, the font of "compact", at jumping heights. The PDF is right. So that picture is compared in Chrome only. */
for (const lang of [0, 1] as Lang[]) for (const { key } of lists.templates) for (const [name, cv] of Object.entries(cvs)) test(`${key} ${lang} ${name}`, async ({ page, browserName }) => {
  await lab(page);
  await same(page, { ...cv, look: { template: key, changes: {} } }, lang, !(browserName === 'webkit' && key === 'compact' && !lang));
});

for (const lang of [0, 1] as Lang[]) for (const font of lists.fonts[lang]) test(`${font.key} in all templates`, async ({ page }) => {
  await lab(page);
  for (const { key } of lists.templates) await same(page, { ...E1, look: { template: key, changes: { [lang ? 'fontEn' : 'fontAr']: font.key } } }, lang, false);
});

test('email and links can be tapped', async ({ page }) => {
  await lab(page);
  expect(await links(await same(page, E1, 1))).toEqual(['mailto:mariam@example.com', 'https://linkedin.com/in/example']);
});

test('title and language, and no maker', async ({ page }) => {
  await lab(page);
  expect(await about(await same(page, E1, 0))).toEqual({ title: 'مريم حسن', lang: 'ar', producer: '', creator: '' });
  expect((await about(await same(page, withJob({}), 0, false))).title).toBe('السيرة الذاتية');      // no name in this language
});

test('letters that no font has', async ({ page }) => {
  await lab(page); await same(page, named('', 'Zoë 😀 Русский ✓'), 1);
});

test('slanted, strong, and Arabic inside an English line', async ({ page }) => {
  await lab(page);
  await same(page, withJob({ text: [[], bullets([{ text: 'Led ' }, { text: 'three sites', italic: true }, { text: ' for ' }, { text: 'شركة النيل', bold: true }, { text: ' (PMP), 2024' }])] }), 1);
});

for (const font of ['plex', 'cairo', 'naskh', 'amiri']) test(`digits, signs and marks in Arabic lines, ${font}`, async ({ page, browserName }) => {
  const lines = ['عملتُ في «شركة (النيل)» من ٢٠١٩ إلى 2024، بنسبة 95% وأكثر', 'خفض التكلفة 20-30% خلال 6 أشهر: الأفضل!', 'إعداد التقارير (Excel / Power BI) + عرض النتائج', 'مسؤولةٌ عن فريقٍ من ١٢ مهندسًا، ثمّ مُنسِّقة C++ و.NET', 'البريد a.b@example.com والموقع example.com/سيرة'];
  const cv = { ...named('سارة عادل', ''), look: { template: 'clear', changes: { fontAr: font } }, sections: [newSection('work', { items: [newItem({ title: ['ممرضة - العناية المركزة (ICU)', ''], text: [bullets(...lines), []] })] })] };
  await lab(page); await same(page, cv, 0, !(browserName === 'webkit' && font === 'naskh'));
});

/* Both directions in one line. As the name, because a bracket that faces the wrong way is easy to see only when it is big.
   Not in Plex: near Arabic words Chrome draws its digits a little lower, and Safari and the PDF do not */
const MIXED: [Lang, string][] = [
  [1, 'Accountant at شركة النيل (مصر) for two years'], [1, 'In (النيل) [مصر] 2024'], [1, 'مصر 2022 (Cairo)'], [1, 'At مدرسة «النور» - 5 years'], [1, 'شركة النيل - Cairo (مصر)'],
  [0, 'سنة 2022 (Cairo)'], [0, 'حاصل على 7.5 (IELTS)'], [0, '0100 555 0134 (WhatsApp)'], [0, 'شركة 2024 [Nile Co]'], [0, 'دورة 2023 «Excel»'], [0, 'أقل من 5 <SLA>'], [0, 'Cairo (مصر) 2022'], [0, 'هاتف \u200e(+20) 100 555'], [0, 'لغة C++ (خمس سنوات) {Qt}'], [0, 'نسبة 95% (KPI)'], [0, 'خبرة ≥ 5 سنوات'], [0, 'معدل 3 ≤ GPA']
];
for (const [lang, line] of MIXED) test(`mixed: ${line}`, async ({ page, browserName }) => {
  await lab(page);
  for (const font of lang ? ['plexe', 'tinos', 'mont'] : ['cairo', 'amiri', 'naskh']) await same(page, { ...named(lang ? '' : line, lang ? line : ''), look: { template: 'clear', changes: { [lang ? 'fontEn' : 'fontAr']: font, namePlus: 16 } } }, lang, !(browserName === 'webkit' && font === 'naskh'));
});

test('strong words between brackets, in both directions', async ({ page }) => {
  const strong = (before: string, word: string, after: string) => bullets([{ text: before }, { text: word, bold: true }, { text: after }]);
  await lab(page);
  await same(page, { ...withJob({ text: [[], strong('Accountant at شركة النيل (', 'مصر', ') for two years')] }), look: { template: 'clear', changes: { fontEn: 'tinos', text: 13 } } }, 1);
  await same(page, { ...withJob({ text: [strong('سنة 2022 (', 'Cairo', ')'), []] }), look: { template: 'clear', changes: { fontAr: 'amiri', text: 13 } } }, 0);
});

test('without internet and without the font it says so', async ({ page, context }) => {
  const make = () => page.evaluate((cv) => window.lab.pdf(cv, 0).catch((e: Error) => e.name), E2);
  await lab(page); await context.setOffline(true);
  expect(await make()).toBe('NeedsInternet');                            // the part that makes PDFs was never loaded
  await context.setOffline(false); await pdfOf(page, E1, 1); await context.setOffline(true);
  expect(await make()).toBe('NeedsInternet');                            // only the font is missing
});
