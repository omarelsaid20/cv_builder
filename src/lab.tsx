/* The test page: any CV with any look. It is only in the test build, never in the real one. */
import { createRoot } from 'react-dom/client';
import type { Cv, Lang } from './cv/types.ts';
import { lists } from './lists/index.ts';
import { measure, place } from './page/breaks.ts';
import { loadFonts, needsOf } from './page/fonts.ts';
import { Pages, WIDE } from './page/Pages.tsx';

const root = createRoot(document.getElementById('root')!);
let drawings = 0;

const lab = {
  lists,

  /* loads, and names the loaded faces */
  async fonts(cv: Cv, lang: Lang): Promise<string[]> {
    await loadFonts(needsOf(cv, lang));
    return [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/["']/g, '')} ${f.weight}`))].sort();
  },

  /* draws the pages, and waits until they stand */
  async show(cv: Cv, lang: Lang, scale = 1): Promise<void> {
    drawings++;
    await new Promise<number>((done) => root.render(<Pages key={drawings} cv={cv} lang={lang} scale={scale} onReady={done} />));
    await Promise.all([...document.querySelectorAll('img')].map((x) => x.decode()));
  },

  /* for each column the first piece of every page */
  starts(): number[][] {
    return [...document.querySelectorAll<HTMLElement>('[data-page="0"] .flow')].map((column) => {
      const high = Number(column.dataset.high), page = place(measure(column, column.closest('.sheet')!.getBoundingClientRect().width / WIDE, high), high);
      return page.flatMap((n, i) => (page[i - 1] === n ? [] : [i]));
    });
  }
};

declare global { interface Window { lab: typeof lab } }
window.lab = lab;
