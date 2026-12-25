/* The way in: loads the part that makes PDFs only when somebody wants one. */
import type { Cv, Lang } from '../cv/types.ts';
import { NeedsInternet } from '../page/fonts.ts';

/* throws NeedsInternet when that part or a font is missing */
export async function loadedPdf(cv: Cv, lang: Lang): Promise<Blob> {
  const { makePdf } = await import('./index.ts').catch(() => { throw new NeedsInternet(); });
  return makePdf(cv, lang);
}
