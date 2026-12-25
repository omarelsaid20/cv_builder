/* Makes the PDF of a CV. Always loaded with import(), because its tools are big. */
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import type { Cv, Lang } from '../cv/types.ts';
import { loadFonts, needsOf } from '../page/fonts.ts';
import { Pages } from '../page/Pages.tsx';
import { TEXTS } from '../texts.ts';
import { fileOf } from './files.ts';
import { readPage } from './read.ts';
import { writePdf } from './write.ts';

/* throws NeedsInternet when a font is missing */
export async function makePdf(cv: Cv, lang: Lang): Promise<Blob> {
  const needs = needsOf(cv, lang), [files] = await Promise.all([Promise.all(needs.map(fileOf)), loadFonts(needs)]);

  /* the page in its full size, where nobody sees it */
  const place = document.createElement('div'), root = createRoot(place);
  place.style.cssText = `position:fixed;top:0;left:0;width:0;height:0;overflow:hidden`;
  place.ariaHidden = 'true'; place.inert = true;
  document.body.append(place);
  try {
    await new Promise<number>((done) => root.render(createElement(Pages, { cv, lang, scale: 1, onReady: done })));
    await Promise.all([...place.querySelectorAll('img')].map((x) => x.decode()));
    const pages = [...place.querySelectorAll<HTMLElement>('.sheet')].map((sheet) => readPage(sheet, files));
    return await writePdf(pages, { title: cv.me.name[lang].trim() || TEXTS.cv[lang], lang: lang ? 'en' : 'ar' });
  } finally {
    root.unmount(); place.remove();
  }
}
