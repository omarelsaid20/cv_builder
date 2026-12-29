import type { Page } from '@playwright/test';
import type { Cv, Lang } from '../../src/cv/types.ts';
import { TEXTS, type TextKey } from '../../src/texts.ts';
import { load, press } from './app.ts';

/* the screens in this language */
export async function speak(page: Page, lang: Lang): Promise<void> {
  if ((await page.locator('html').getAttribute('lang')) !== (lang ? 'en' : 'ar')) await press(page, TEXTS.lang[lang ? 0 : 1]);
}

/* The 9 screens, one after the other, with this CV as the open one: it needs a job and a skill. A phone shows the groups of Design one at a time, and each counts */
export async function walk(page: Page, cv: Cv, lang: Lang, at: (screen: string) => Promise<void>): Promise<void> {
  const tap = (key: TextKey) => press(page, TEXTS[key][lang]), id = (kind: string) => page.locator('.card', { has: page.getByRole('heading', { name: SECTION[kind][lang], exact: true }) });
  const form = async (screen: string) => { await page.locator('.fm').waitFor(); await at(screen); await page.goBack(); await page.locator('.cards').waitFor(); };

  await load(page, cv); await speak(page, lang);
  await tap('home'); await page.locator('.shelf').waitFor(); await at('list');
  await tap('fresh'); await page.locator('.grid .sheetb').first().waitFor(); await at('templates');
  await page.goBack(); await page.locator('.shelf .sheetb').first().click(); await page.locator('.cards').waitFor(); await at('content');
  await page.locator('.ch .sq').first().click(); await at('options of a section');
  await tap('addSec'); await page.getByRole('dialog').waitFor(); await at('add a section'); await page.goBack(); await page.getByRole('dialog').waitFor({ state: 'detached' });
  await page.locator('[data-row="me"]').click(); await form('personal details');
  await id('work').locator('.row').first().click(); await form('a job');
  await id('skills').locator('.row').first().click(); await form('skills');
  await tap('design');
  const groups = page.locator('.pills button'), count = await groups.count();
  for (let n = 0; n < Math.max(1, count); n++) { if (count) await groups.nth(n).click(); await at(`design ${n + 1}`); }
  if (count) { await tap('view'); await page.locator('.pvw .pg').first().waitFor(); await at('preview'); }
  await tap('dl'); await page.getByRole('dialog').waitFor(); await at('download');
}
const SECTION: Record<string, [string, string]> = { work: ['الخبرة العملية', 'Work experience'], skills: ['المهارات', 'Skills'] };
