import type { Page } from '@playwright/test';
import type {} from '../../src/lab.tsx';      // for the type of window.lab

export async function lab(page: Page): Promise<void> {
  await page.goto('/lab.html?plain');      // without the buttons
  await page.waitForFunction(() => 'lab' in window);
}
