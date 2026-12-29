import { readFile } from 'node:fs/promises';
import { expect, type Download, type Locator, type Page } from '@playwright/test';
import { toFile } from '../../src/cv/file.ts';
import type { Cv } from '../../src/cv/types.ts';
import type { Saved } from '../../src/state/store.ts';

/* the button with exactly this name */
export const press = (page: Page, name: string): Promise<void> => page.getByRole('button', { name, exact: true }).click();

/* the field with exactly this label */
export const field = (page: Page, label: string): Locator => page.getByLabel(label, { exact: true });

/* the list of CVs, in English. Through an empty page: the same address again would be a reload, which opens the same place */
export async function open(page: Page): Promise<void> {
  await page.goto('about:blank');
  await page.goto('/');
  await page.getByRole('button', { name: 'New CV', exact: true }).waitFor();
}

const editor = (page: Page) => page.getByRole('button', { name: 'Download', exact: true }).waitFor();

/* a new CV in the editor */
export async function fresh(page: Page, template = 'Clear'): Promise<void> {
  await open(page);
  await press(page, 'New CV');
  await press(page, template);
  await editor(page);
}

export const giveFile = (page: Page, name: string, text: string): Promise<void> => field(page, 'Open a saved file').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });

/* this CV in the editor, through "Open a saved file" */
export async function load(page: Page, cv: Cv): Promise<void> {
  await open(page);
  const before = (await saved(page)).length;
  await giveFile(page, 'cv.json', toFile(cv));
  await editor(page);
  await expect.poll(async () => (await saved(page)).length).toBe(before + 1);
}

/* what the database holds, in the order of the list */
export const saved = (page: Page): Promise<Saved[]> => page.evaluate(() => new Promise<Saved[]>((done, fail) => {
  const ask = indexedDB.open('cvs');
  ask.onerror = () => fail(ask.error);
  ask.onsuccess = () => {
    const all = ask.result.transaction('cvs').objectStore('cvs').getAll();
    all.onsuccess = () => { ask.result.close(); done((all.result as Saved[]).sort((a, b) => a.order - b.order)); };
    all.onerror = () => fail(all.error);
  };
}));
export const kept = async (page: Page): Promise<Cv[]> => (await saved(page)).map((x) => x.cv);

/* all files that this page gives from now on */
export function files(page: Page) {
  const got: Download[] = [];
  page.on('download', (file) => got.push(file));
  return { got, names: () => expect.poll(() => got.map((f) => f.suggestedFilename()), { timeout: 20_000 }) };
}
export const bytes = async (file: Download) => new Uint8Array(await readFile(await file.path()));
