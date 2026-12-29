/* The way in: loads the part that makes PDFs only when somebody wants one. */
import type { Cv, Lang } from '../cv/types.ts';
import { fetchFonts, NeedsInternet } from '../page/fonts.ts';

/* Starts to load all that a PDF needs, while the person still looks at the window. Without internet it does not try: some browsers remember that a part was missing */
export function preparePdf(cv: Cv, langs: Lang[]): void {
  if (!navigator.onLine) return;
  import('./index.ts').catch(() => { /* loadedPdf tries again, and says so */ });
  for (const lang of langs) fetchFonts(cv, lang);
}

/* throws NeedsInternet when that part or a font is missing */
export async function loadedPdf(cv: Cv, lang: Lang): Promise<Blob> {
  const { makePdf } = await import('./index.ts').catch(() => { throw new NeedsInternet(); });
  return makePdf(cv, lang);
}
