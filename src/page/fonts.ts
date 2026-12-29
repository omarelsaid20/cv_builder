/* The fonts of the CV page. The page and the PDF use the same files, and only the ones that a page needs. */
import { showDate, showRange } from '../cv/dates.ts';
import { valuesOf } from '../cv/look.ts';
import { itemShows, kindOf, sectionName, sectionShows } from '../cv/shows.ts';
import type { Cv, Lang } from '../cv/types.ts';
import { packageOf } from '../lists/check.ts';
import { lists } from '../lists/index.ts';
import { TEXTS } from '../texts.ts';

export type FontPart = 'arabic' | 'latin' | 'latin-ext';
export type FontNeed = { key: string; part: FontPart; weight: 400 | 700; italic: boolean };      // key of a font in the list
export class NeedsInternet extends Error { name = 'NeedsInternet'; }
export class FontMissing extends NeedsInternet {}

/* Fixed, so that every browser takes a letter from the same file. The space is in the Arabic list on purpose: the Arabic files hold a space, but no digits. */
export const LETTERS: Record<FontPart, string> = {
  arabic: 'U+20,U+A0,U+600-6FF,U+750-77F,U+870-88E,U+890-891,U+897-8E1,U+8E3-8FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',
  latin: 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
};
export const COMMON = 'U+20,U+A0,U+60C,U+61B,U+61F,U+621-63A,U+640-655,U+660-669,U+670,U+6A4';      // the Arabic letters that all 12 fonts have

export const SPARE = 'plex';                        // draws the Arabic letters that the chosen font has not
export const PARTS: FontPart[] = ['arabic', 'latin', 'latin-ext'];

function inside(ranges: string): (code: number) => boolean {
  const all = ranges.split(',').map((r) => r.slice(2).split('-').map((x) => parseInt(x, 16)));
  return (code) => all.some(([from, to = from]) => code >= from && code <= to);
}
export const inPart = { arabic: inside(LETTERS.arabic), latin: inside(LETTERS.latin), 'latin-ext': inside(LETTERS['latin-ext']) }, inCommon = inside(COMMON);

/* Arabic text never slants, so the slanted files of Amiri are left out. */
const files = import.meta.glob<string>(['/node_modules/@fontsource/*/files/*-{arabic,latin,latin-ext}-{400,700}-{normal,italic}.woff', '!/node_modules/@fontsource/amiri/files/*-italic.woff'], { query: '?url', import: 'default', eager: true, exhaustive: true });
const packages = new Map(lists.fonts.flat().map((f) => [f.key, packageOf(f.family)]));

function urlOf({ key, part, weight, italic }: FontNeed): string | undefined {
  const name = packages.get(key);
  return files[`/node_modules/@fontsource/${name}/files/${name}-${part}-${weight}-${italic ? 'italic' : 'normal'}.woff`];
}

export const stackOf = (key: string): string => (key === SPARE ? `'cv-${key}',sans-serif` : `'cv-${key}','cv-${SPARE}',sans-serif`);

type Run = { text: string; head?: boolean; bold?: boolean; italic?: boolean };

/* every word that the page of this CV can draw, and how */
function runsOf(cv: Cv, lang: Lang): Run[] {
  const { me } = cv, form = valuesOf(cv.look).dateForm, out: Run[] = [];
  const add = (...texts: string[]) => { for (const text of texts) out.push({ text }); };
  const heading = (text: string) => out.push({ text, head: true, bold: true });
  const rich = (blocks: Cv['sections'][number]['text'][Lang]) => { for (const b of blocks) out.push(...b.spans); };

  if (me.name[lang].trim()) heading(me.name[lang]);
  else out.push({ text: TEXTS.name[lang], head: true });
  heading(TEXTS.contact[lang]);
  add(me.job[lang] || TEXTS.job[lang], me.city[lang], me.email, me.phone);
  for (const d of me.details) {
    const kind = lists.details.find((k) => k.key === d.kind)!;
    add(kind.label ? `${kind.name[lang]}: ` : '', kind.words ? d.words[lang] : kind.date ? showDate(d.fact, lang, 'my') : d.fact);
  }

  const seen = cv.sections.filter((s) => !s.hidden), nothing = !seen.some((s) => sectionShows(s, lang));
  for (const s of seen) if (nothing || sectionShows(s, lang)) {
    const kind = kindOf(s);
    heading(sectionName(s, lang));
    rich(s.text[lang]);
    for (const x of s.items) if (!x.hidden && itemShows(x, kind, lang)) {
      const title = x.title[lang].trim();
      if (kind.form === 'list') { add(title, s.levels && x.level >= 0 ? `(${kind.levels?.[x.level]?.[lang] ?? ''})` : ''); continue; }
      const second = [x.second[lang], x.city[lang]].filter((w) => w.trim()).join(lang ? ', ' : '، ');
      out.push({ text: title || second, bold: true });
      add(second, kind.dates ? showRange(x, kind.dates, lang, form) : '', x.phone, x.email, x.link);
      rich(x.text[lang]);
    }
  }
  return out;
}

export function needsOf(cv: Cv, lang: Lang): FontNeed[] {
  const v = valuesOf(cv.look), font = lang ? v.fontEn : v.fontAr, headFont = (lang ? v.headFontEn : v.headFontAr) || font;
  const needs = new Map<string, FontNeed>();
  const add = (key: string, code: number, weight: 400 | 700, slanted: boolean): boolean => {
    for (const part of PARTS) if (inPart[part](code)) for (const italic of slanted ? [true, false] : [false]) {
      const need = { key, part, weight, italic };
      if (urlOf(need)) { needs.set(nameOf(need), need); return part !== 'arabic' || inCommon(code); }
    }
    return false;                            // this font has not the letter, or perhaps not
  };
  for (const run of runsOf(cv, lang)) for (const letter of new Set(run.text)) {
    const code = letter.codePointAt(0)!, weight = run.bold ? 700 : 400;
    if (!add(run.head ? headFont : font, code, weight, !!run.italic)) add(SPARE, code, weight, false);
  }
  return [...needs.values()];
}

export const nameOf = (n: FontNeed) => `${n.key} ${n.part} ${n.weight} ${n.italic}`;

const bytes = new Map<string, Promise<ArrayBuffer>>();

/* loaded once: the same bytes for the page and the PDF */
export function bytesOf(need: FontNeed): Promise<ArrayBuffer> {
  const url = urlOf(need);
  if (!url) return Promise.reject(new Error(`no file for ${nameOf(need)}`));
  let one = bytes.get(url);
  if (!one) { one = load(url); bytes.set(url, one); one.catch(() => bytes.delete(url)); }
  return one;
}

async function load(url: string): Promise<ArrayBuffer> {
  const box = 'caches' in globalThis ? await caches.open('cv-fonts').catch(() => undefined) : undefined;      // not there on http
  const kept = await box?.match(url).catch(() => undefined);
  if (kept) return kept.arrayBuffer();
  const answer = await fetch(url).catch(() => undefined);
  if (!answer?.ok || /html/i.test(answer.headers.get('content-type') ?? '')) throw new FontMissing();      // some networks answer with a page of their own
  await box?.put(url, answer.clone()).catch(() => undefined);      // a full disk is no reason to stop
  return answer.arrayBuffer();
}

/* The fonts of this CV in both languages, for when there is no internet later: the other language is not on the screen, and on a phone Content shows no page. When the browser has nothing else to do */
export function keepFonts(cv: Cv): () => void {
  const wait = setTimeout(() => {
    const idle = globalThis.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 0));      // Safari has it only since a short time
    idle(() => { fetchFonts(cv, 0); fetchFonts(cv, 1); });
  }, 2000);
  return () => clearTimeout(wait);
}

export function fetchFonts(cv: Cv, lang: Lang): void { for (const need of needsOf(cv, lang)) bytesOf(need).catch(() => { /* who needs it tries again, and says so */ }); }

const faces = new Map<string, Promise<FontFace>>();      // by name, in the order of their first use

export async function loadFonts(needs: FontNeed[]): Promise<void> {
  await Promise.all(needs.map((need) => {
    const name = nameOf(need);
    let face = faces.get(name);
    if (!face) { face = makeFace(need); faces.set(name, face); face.catch(() => faces.delete(name)); }
    return face;
  }));
}

async function makeFace(need: FontNeed): Promise<FontFace> {
  const face = await new FontFace(`cv-${need.key}`, await bytesOf(need), { weight: String(need.weight), style: need.italic ? 'italic' : 'normal', unicodeRange: LETTERS[need.part] }).load();
  ready.set(nameOf(need), face);
  /* The browser looks into the last one first, and a space is in two lists. So the parts always stand in the same order, whichever came first. */
  for (const part of [...PARTS].reverse()) { const one = ready.get(nameOf({ ...need, part })); if (one) { document.fonts.delete(one); document.fonts.add(one); } }
  return face;
}
const ready = new Map<string, FontFace>();
