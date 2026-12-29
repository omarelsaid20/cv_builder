import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Lang } from '../../src/cv/types.ts';
import { lists } from '../../src/lists/index.ts';
import { files, fresh, load, open, press } from '../help/app.ts';
import { E1, longCv, onlyIn, withJob } from '../help/cvs.ts';
import { faults } from '../help/faults.ts';
import { lab } from '../help/lab.ts';
import { show } from '../help/page.ts';
import { speak, walk } from '../help/walk.ts';

const SIZES = [[320, 640], [360, 740], [390, 844], [844, 390], [768, 1024], [1024, 768], [1280, 800], [1440, 900]];
const LANGS = [0, 1] as Lang[];
const only = (name: string) => test.beforeEach(({}, info) => test.skip(info.project.name !== name, 'These set their own sizes'));

test.describe('every size', () => {
  only('chrome');
  /* one answer for the whole way, so that all mistakes are seen at once */
  async function check(page: Page, lang: Lang) {
    const all: Record<string, string[]> = {};
    await walk(page, E1, lang, async (screen) => { const found = await faults(page); if (found.length) all[screen] = found; });
    expect(all).toEqual({});
  }
  for (const lang of LANGS) {
    for (const [width, height] of SIZES) test(`${width} x ${height}, ${lang ? 'English' : 'Arabic'}`, async ({ page }) => { await page.setViewportSize({ width, height }); await check(page, lang); });

    for (const [width, height] of [[390, 844], [1280, 800]]) test(`double-size text at ${width}, ${lang ? 'English' : 'Arabic'}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '200%'; }));
      await check(page, lang);
    });

    /* what the setting of the browser does: "rem" and the point where the page moves beside the form both change */
    test(`the browser's own text size, ${lang ? 'English' : 'Arabic'}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await (await page.context().newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: 32 } });
      await check(page, lang);
    });
  }
});

test.describe('axe', () => {
  only('chrome');
  const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
  /* sure: also what axe could not decide counts */
  async function broken(page: Page, part?: string, sure?: true) {
    let axe = new AxeBuilder({ page }).withTags(TAGS);
    if (part) axe = axe.include(part);
    const { passes, violations, incomplete } = await axe.analyze();
    expect(passes.length).toBeGreaterThan(sure ? 0 : 4);
    return [...violations, ...(sure ? incomplete : [])].flatMap((x) => x.nodes.map((n) => `${x.id}: ${n.html.slice(0, 160)} | ${n.failureSummary?.split('\n').slice(1, 3).join(' ').trim()}`));
  }
  for (const lang of LANGS) for (const [width, height] of [[390, 844], [1280, 800]]) test(`the screens at ${width}, ${lang ? 'English' : 'Arabic'}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height });
    const all: Record<string, string[]> = {};
    await walk(page, E1, lang, async (screen) => { const found = await broken(page); if (found.length) all[screen] = found; });
    expect(all).toEqual({});
  });
  for (const { key } of lists.templates) test(`the page in ${key} with every colour`, async ({ page }) => {
    test.slow();
    await lab(page);
    const all: Record<string, string[]> = {};
    for (const { colour, name } of lists.colours) {
      await show(page, { ...E1, look: { template: key, changes: { colour } } }, 1);
      const found = await broken(page, '.pg');
      /* the empty edge of a column lies over the header, and axe then says nothing about the colours there */
      await page.evaluate(() => { for (const x of document.querySelectorAll<HTMLElement>('.win')) x.style.display = 'none'; });
      found.push(...await broken(page, '.hd', true));
      if (found.length) all[name[1]] = found;
    }
    expect(all).toEqual({});
  });
});

test.describe('the keyboard alone', () => {
  only('chrome');
  /* the part in use: its name, and what is wrong with it */
  const now = (page: Page) => page.evaluate(() => {
    const x = document.activeElement as HTMLElement;
    if (!x || x === document.body) return { name: '', wrong: '' };
    const words = x.cloneNode(true) as HTMLElement;
    for (const hidden of words.querySelectorAll('[aria-hidden=true]')) hidden.remove();
    const r = x.getBoundingClientRect(), name = (x.getAttribute('aria-label') ?? x.closest('label')?.querySelector('span')?.textContent ?? words.textContent!).trim(), wrong: string[] = [];
    if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) if (!x.matches('.pv')) wrong.push(`outside the window (${Math.round(r.top)} to ${Math.round(r.bottom)})`);
    for (const y of [r.top + 3, (r.top + r.bottom) / 2, r.bottom - 3]) {
      const top = document.elementFromPoint((r.left + r.right) / 2, y);
      if (top && !x.contains(top) && !top.contains(x)) { wrong.push(`under ${top.tagName.toLowerCase()}.${top.className}`); break; }
    }
    const line = [x, x.closest('.choose'), x.closest('.rt')].map((e) => e && getComputedStyle(e)).some((s) => s && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2);
    if (!line) wrong.push('no outline');
    return { name, wrong: wrong.join(', ') };
  });

  for (const [width, height] of [[1280, 800], [390, 700]]) test(`from "New CV" to the PDF at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const { names } = files(page), wrong: string[] = [];
    async function key(k: string) { await page.keyboard.press(k); await page.waitForTimeout(30); let at = await now(page); for (let n = 0; n < 10 && at.wrong; n++) { await page.waitForTimeout(50); at = await now(page); } if (at.wrong) wrong.push(`${k}: ${at.name}: ${at.wrong}`); return at.name; }
    async function to(name: string) { for (let n = 0; n < 80; n++) if ((await key('Tab')).startsWith(name)) return; throw new Error(`Tab does not reach ${name}`); }

    await to('New CV'); await key('Enter'); await page.locator('.grid .sheetb').first().waitFor();
    await to('Clear'); await key('Space'); await page.locator('.cards').waitFor();
    await to('Personal details'); await key('Enter'); await page.locator('.fm').waitFor();
    await to('Full name'); await page.keyboard.type('Sara Adel');
    await to('Done'); await key('Enter'); await page.locator('.cards').waitFor();
    expect((await now(page)).name).toContain('Sara Adel');                     // back at the card
    await to('Move: Skills'); await key('ArrowUp'); await key('ArrowDown');
    for (let n = 0; n < 40 && !(await key('Shift+Tab')).startsWith('Download'); n++);
    await key('Enter'); await page.getByRole('dialog').waitFor();
    await to('Download PDF'); await key('Enter');
    await names().toEqual(['Sara-Adel-CV-English.pdf']);
    expect(wrong).toEqual([]);
  });
});

test('a moved card is read out', async ({ page }) => {
  await fresh(page);
  await page.getByRole('button', { name: 'Move: Skills', exact: true }).press('ArrowUp');
  await expect(page.getByRole('status').filter({ hasText: 'Skills: 3 of 5' })).toBeAttached();
});

test.describe('one language on every screen', () => {
  /* every word of the screen, also those only for screen readers. Without the switch, and without the examples in the small pictures */
  const words = (page: Page) => page.evaluate(() => {
    const out: string[] = [document.title], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const x = node instanceof Element ? node : node.parentElement!;
      if (x.closest('.lang,.small,script,style')) continue;
      if (node instanceof Element) out.push(...['aria-label', 'title', 'alt', 'placeholder'].map((k) => node.getAttribute(k) ?? '')); else out.push(node.textContent!);
    }
    return out.filter((x) => x.trim());
  });
  for (const lang of LANGS) test(lang ? 'English' : 'Arabic', async ({ page }) => {
    const both = withJob({ title: ['ممرضة', 'Nurse'], from: '2020-03', now: true }), one = onlyIn({ ...both, me: { ...both.me, name: ['مريم حسن', 'Sara Adel'] }, sections: [...both.sections, ...E1.sections.filter((s) => s.kind === 'skills').map((s) => ({ ...s, items: s.items.slice(2, 4) }))] }, lang);
    const found: string[] = [], other = lang ? /[\u0600-\u06ff]/ : /[a-z]/i;
    await walk(page, one, lang, async (screen) => { for (const text of await words(page)) if (other.test(text.replace(/\b(PDF|JPG|PNG|Safari|Chrome)\b/g, ''))) found.push(`${screen}: ${text}`); });
    expect(found).toEqual([]);
  });
});

test.describe('the keyboard of the phone is open', () => {
  only('chrome');
  test.use({ viewport: { width: 390, height: 420 } });
  test('every field is between the bars', async ({ page }) => {
    const found: string[] = [];
    async function check() {
      const fields = page.locator('.fm').locator('input:not([type=checkbox]):not([type=file]),select:enabled,.ed'), count = await fields.count();
      expect(count).toBeGreaterThan(5);
      for (const n of [...Array(count).keys(), ...Array(count).keys()].map((x, i) => (i < count ? x : count - 1 - x))) {      // down, and up again
        await fields.nth(n).focus();
        await expect.poll(() => fields.nth(n).evaluate((x) => {
          const label = (x.closest('.f') ?? x).getBoundingClientRect(), r = x.getBoundingClientRect(), room = x.closest('.panel')!.getBoundingClientRect();
          return label.top >= room.top - 1 && r.bottom <= room.bottom + 1;
        }), { timeout: 1000 }).toBe(true).catch(async () => { found.push(await fields.nth(n).evaluate((x) => x.getAttribute('aria-label') ?? x.closest('.f')!.querySelector('span')!.textContent!)); });
      }
    }
    await load(page, E1);
    await page.locator('[data-row="me"]').click(); await check(); await press(page, 'Done');
    await page.locator('[data-row^="i:"]').first().click(); await check();
    expect(found).toEqual([]);
  });
});

test.describe('less movement', () => {
  only('chrome');
  const moves = async (page: Page) => {
    await page.addInitScript(() => {
      const all: string[] = [];
      Object.assign(window, { all });
      for (const name of ['scrollTo', 'scrollBy', 'scrollIntoView'] as const) {
        const real = Element.prototype[name] as (...x: unknown[]) => void;
        Element.prototype[name] = function (this: Element, ...x: unknown[]) { all.push(String((x[0] as ScrollToOptions | undefined)?.behavior)); real.apply(this, x); };
      }
    });
    await page.setViewportSize({ width: 1280, height: 800 });
    await load(page, longCv(8)); await speak(page, 1);
    const rows = page.locator('[data-row^="i:"],[data-row="me"]'), count = await rows.count();
    expect(count).toBeGreaterThan(8);
    for (let n = 0; n < count; n++) { await rows.nth(n).click(); await page.locator('.sheet .on').first().waitFor({ state: 'attached' }); await page.waitForTimeout(100); await press(page, 'Done'); await page.locator('.cards').waitFor(); }
    return page.evaluate(() => (window as unknown as { all: string[] }).all.filter((x) => x === 'smooth').length);
  };
  test('nothing glides', async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); expect(await moves(page)).toBe(0); });
  test('without that wish it does', async ({ page }) => { expect(await moves(page)).toBeGreaterThan(0); });
});
