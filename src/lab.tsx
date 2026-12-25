/* The test page: any CV with any look. It is only in the test build, never in the real one. */
import type { Cv, Lang } from './cv/types.ts';
import { lists } from './lists/index.ts';
import { loadFonts, needsOf } from './page/fonts.ts';

const lab = {
  lists,

  /* loads, and names the loaded faces */
  async fonts(cv: Cv, lang: Lang): Promise<string[]> {
    await loadFonts(needsOf(cv, lang));
    return [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/["']/g, '')} ${f.weight}`))].sort();
  }
};

declare global { interface Window { lab: typeof lab } }
window.lab = lab;
