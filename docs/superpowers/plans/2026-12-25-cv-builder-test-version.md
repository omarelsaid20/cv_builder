# CV Builder Test Version Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the free Arabic and English CV website of the approved design, so that 10 to 20 friends can make a real CV alone and download it as a PDF.

**Architecture:** A website that is only files. Everything that can grow (templates, fonts, sections, colours, details) is a list. One component draws the CV page, for the preview, the small pictures and the PDF. The PDF part reads that page as the browser drew it, and writes the same letters at the same places.

**Tech Stack:** React 19, TypeScript, Vite, plain CSS, PDFKit with our own letter writer, IndexedDB, Cloudflare Pages. Tests: Vitest and Playwright.

**Spec:** [the design](../../ui-ux/02-design.md), [the user flow](../../ui-ux/01-user-flow.md), [the product](../../business/02-product.md), [the data rules](../../business/04-privacy-legal-risks.md). [The model file](../../ui-ux/test-model.html) (`M` below) has the exact lists, texts, styles and values.

## For the owner

| Stage | What you can see at the end | What I need from you |
|---|---|---|
| **1. The page and the PDF** (tasks 1 to 7) | A test page that makes the PDFs, on your phone | Try it on an Android phone and an iPhone. Task 7 has the list |
| **2. The website** (tasks 8 to 14) | Every screen of the model, and now it saves and downloads | Before it starts: 5 friends tried the model, and somebody checked the texts. Or you say "go on" |
| **3. Good enough for friends** (tasks 15 to 18) | A link that you can send | Your own Cloudflare account (free), and a name for the website |

**After your yes, and not before,** I make this folder a git project on this computer only (`git init`), and download free tools: about 120 MB of packages, and two test browsers of a few hundred MB. Nothing goes online without you.

**Small decisions of mine. Tell me if you want another one:**

1. An example CV never changes. The first change makes a copy under "Your CVs".
2. ٠١٢ typed in a phone, email, link or number becomes 012, because both languages share it. Digits in your own sentences stay as typed.
3. The Download window stays open after the PDF, so that the file for later is not missed.
4. A new version of the website waits for the next visit. It never interrupts somebody who is typing.
5. Google does not show the test version.

## Global Constraints

- **Node 24. Exact versions:** react and react-dom 19.3.1, idb 8.0.4, pdfkit 0.21.0, fontkit 3.1.1, 24 `@fontsource/*` packages 5.3.1 (source-sans-3 is 5.3.2). For building and testing: vite 8.4.6, @vitejs/plugin-react 6.4.0, typescript 7.1.2, vite-plugin-pwa 2.0.0, workbox-build and workbox-window 7.4.1, vitest 5.1.2, @playwright/test 1.66.1, @axe-core/playwright 4.14.1, pdfjs-dist 6.5.438, @hyzyla/pdfium 3.0.1, pngjs 7.0.0, @types/react 19.3.4, @types/react-dom 19.3.0, @types/pdfkit 0.17.7, @types/pngjs 6.0.5, @types/node 26.6.12. No other package without asking.
- **Only files, no server.** Nothing is loaded from another company. Nothing is counted. Words of a CV never go into a request, an address or an error report.
- **One language on a screen.** Only the switch shows the name of the other one. Every text is `[Arabic, English]`, in `src/texts.ts` or in a list. Arabic texts do not guess if the reader is a man or a woman.
- **No suggestions,** no tips, nothing required. Every field starts empty.
- **Blue, no yellow.** `#9FD2FF` behind the cards and for the open part, `#10264A` main button and text (`#28426E` under the mouse), `#E1E3E4` around the page, `#565C68` small text, `#FF9E87` missing or changed (always with words), `#A3190F` delete.
- **Letters of the screens:** IBM Plex Sans Arabic 16 px, notes 13 px or more, titles Markazi Text. Buttons and fields 44 px high or more. Sizes are written in `rem`, so that double-size text works. On the CV page they are in `px`.
- **A4, 794 × 1123 px at 96 dots per inch.** Digits 0 to 9 on the screens and in dates.
- **From 900 px wide** the form stands beside the page. Everything works from 360 px, and at 320 px without sideways scrolling.
- **Browsers of the last 3 years:** Chrome, Safari, Samsung Internet, Edge, Firefox. Vite's own target covers them.
- **Limits:** text 8 to 13 step 0.5; titles +0 to +9 step 1; name +4 to +24 step 1; line 1.2 to 2 step 0.1; between sections 6 to 30 step 2; side margins 8 to 30 mm step 2; top and bottom 6 to 28 mm step 2. Undo: 80 steps.
- **Code:** strict TypeScript. Imports carry their `.ts` or `.tsx` ending, and only TypeScript that Node runs by itself (`erasableSyntaxOnly`), because the tools run in Node. Nothing that a person typed is ever put on a page as HTML.
- **Commits:** `git add -A`, then `git commit` with the words given, ending with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Nothing is pushed anywhere.
- **Tests:** at most 4 browsers at once on this computer (`workers: 4`). 16 at once crashed them.

## Review Focus

1. **Arabic digits from the phone's keyboard.** `٠١٠٠ ٥٥٥ ٠١٣٤` in Phone must be `0100 555 0134` in both CVs. Task 12.
2. **Text pasted from Word or WhatsApp,** with "•" signs, colours and other fonts. It must become clean bullets, without double signs. Task 12.
3. **Letters that none of our fonts has,** such as 😀, ✓ or Русский. The same on the page and in the PDF, with no empty box and no failed file. Task 6.
4. **The phone throws the page away** while the person reads a message in another app. Coming back must show the same form with every word. Task 11.
5. **A photo that lies on its side,** as phones store them. It must stand upright, and a file that the browser cannot read must say so. Task 12.

## Map of files

| Path | Responsible for |
|---|---|
| `index.html`, `src/main.tsx` | The website |
| `lab.html`, `src/lab.tsx` | The test page: any CV, any look, make a PDF. Only in the test build, never in the real one |
| `src/lists/` | Sections, details, fonts, colours, templates, choices of Design, and `check.ts` that checks them |
| `src/texts.ts` | Every text of the screens |
| `src/cv/` | What a CV is, with no React: `types`, `rich`, `dates`, `shows`, `look`, `make`, `examples`, `rules`, `file` |
| `src/state/` | `history` (Undo), `store` (saving), `app` (all actions), `places` (Back), `device` (Safari, browsers inside apps) |
| `src/page/` | The CV page: `Pages`, `Section`, `Head`, `icons`, `breaks` (page breaks), `fonts` (loading), `page.css` |
| `src/pdf/` | `read` (the page to marks), `write` (marks to a PDF), `letters` (our letter writer), `index`. Loaded only when needed |
| `src/screens/` | `App`, `Home`, `Pick`, `Editor`, `Content`, `Form`, `RichField`, `photo`, `Design`, `Download`, `parts`, `screens.css` |
| `public/_headers` | The rules that Cloudflare sends with every file |
| `tools/serve.ts` | Serves a built folder as Cloudflare does: the rules of `_headers`, and compression. `--host` opens it to phones on the same Wi-Fi |
| `tools/font-names.ts`, `tools/licences.ts` | The outlines of the 24 font names, made before a start or a build. A Vite plugin that writes one file with all licences |
| `tests/unit`, `tests/pdf`, `tests/e2e`, `tests/help` | Rules in Node; page and PDF in browsers; screens in browsers; shared helpers |

From task 8 on, `M` shows every look and behaviour that this plan does not name. Where they differ, this plan wins.

**The model's short names and ours:**

| In `M` | Here |
|---|---|
| `KINDS` keys `edu langs certs pubs vol members refs hobbies` | `education languages certificates publications volunteering memberships references interests`. The others keep their name |
| `KINDS` fields `t f add a b c d x link ct lv lvs side` | `name form add first second city dates details link contact levels levelsOn side`. `details` is `'bullets'`, or `'plain'` for education, certificates, publications and awards |
| `MORE` keys `nation marital army drive` | `nationality marital military driving` |
| `MORE` fields `t w date ltr tag` | `name words date ltr label` |
| Values `cols at sc head hs date df sk ph ic c` | `columns sideAt sideColour head titles dateAt dateForm skills photo icons colour` |
| Values `fa fe ha he ts hz nz lh sg mx my` | `fontAr fontEn headFontAr headFontEn text titlePlus namePlus line gap marginX marginY` |

Keys of fonts and templates, and all other values, stay as in `M`.

---

## Stage 1: the page and the PDF

### Task 1: The project, and lists that check themselves

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/cv/types.ts`, `src/lists/{sections,details,fonts,colours,templates,choices,index,check}.ts`
- Test: `tests/unit/lists.test.ts`

**Interfaces:**
- Produces, in `src/cv/types.ts`:

```ts
export type Lang = 0 | 1;                    // 0 Arabic, 1 English
export type Both<T = string> = [T, T];       // [Arabic, English]
export type Span = { text: string; bold?: true; italic?: true };
export type Block = { bullet?: true; spans: Span[] };
export type Rich = Block[];                  // [] is "nothing written"
export type Item = { id: string; title: Both; second: Both; city: Both; text: Both<Rich>; from: string; to: string; now: boolean;
  link: string; phone: string; email: string; level: number; hidden: boolean; check: Both<boolean> };   // level -1: none. check: the other language changed
export type Section = { id: string; kind: Kind; name: Both; text: Both<Rich>; hidden: boolean; side: boolean; levels: boolean; items: Item[]; check: Both<boolean> };
export type Detail = { id: string; kind: DetailKey; fact: string; words: Both };
export type Me = { photo: string; name: Both; job: Both; email: string; phone: string; city: Both; details: Detail[]; check: Both<boolean> };
export type Look = { template: string; changes: Partial<Values> };
export type Cv = { id: string; look: Look; me: Me; sections: Section[] };
export type Part = 'me' | `s:${string}` | `i:${string}:${string}`;   // what a form edits: s:section, i:section:entry
```

  `Kind`, `DetailKey` and `Values` come from the lists. Dates are `'2024'`, `'2024-03'` or `'2024-03-15'`. `photo` is `''` or a `data:image/jpeg;base64,` picture.
- Produces, in `src/lists/index.ts`, `lists: Lists`. The npm package of a font is its family in lower case with hyphens.

```ts
export type SectionKind = { key: string; name: Both; form?: 'text' | 'list'; add?: Both; first?: Both; second?: Both; city?: true; dates?: 1 | 2; details?: 'bullets' | 'plain'; link?: true; contact?: true; levels?: Both[]; levelsOn?: true; side?: true };
export type DetailKind = { key: string; name: Both; words?: true; date?: true; ltr?: true; label?: true };
export type Font = { key: string; family: string; name: string; scale: number; like?: string };
export type Choice = { value: string | number; name: Both };
export type Lists = { kinds: SectionKind[]; details: DetailKind[]; fonts: Both<Font[]>; colours: { colour: string; name: Both }[]; base: Values; templates: { key: string; name: Both; values: Partial<Values> }[]; titles: Choice[];
  layout: { key: keyof Values; name: Both; columns?: 2; choices: Choice[] }[]; sizes: { key: keyof Values; from: number; to: number; step: number }[]; levels: Both[]; skillLevels: Both[]; months: Both<string[]> };
```

- Produces, in `src/lists/check.ts`: `checkLists(lists: Lists): string[]` and `checkFiles(lists: Lists, files: Set<string>): string[]`, one sentence for each fault.

- [ ] **Step 1: Start the project**

`git init -b main`, then install the versions of Global Constraints with `npm install --save-exact`. `.gitignore`: `node_modules`, `dist`, `dist-test`, `test-results`, `playwright-report`. Scripts: `dev` (`vite`), `types` (`tsc --noEmit`), `test` (`vitest run`), `build` (`npm run types && vite build`), `build:test` (`vite build --mode test`, into `dist-test`, with `lab.html`), `e2e` (`npm run build:test && playwright test`), `serve` (`node tools/serve.ts`). In `vite.config.ts`: `build.assetsInlineLimit: 0`, so that small font files stay files, and `test.include: ['tests/unit/**/*.test.ts']`.

Run: `npm run types`
Expected: no output, exit code 0.

- [ ] **Step 2: Write the failing test**

```ts
const broken = (change: (l: Lists) => void) => { const l = structuredClone(lists); change(l); return checkLists(l); };
const files = new Set(globSync('node_modules/@fontsource/*/files/*.woff').map((f) => basename(f)));

test('every line of every list is right', () => expect([...checkLists(lists), ...checkFiles(lists, files)]).toEqual([]));
test('nothing of the design is missing', () => expect([lists.kinds, lists.details, lists.fonts[0], lists.fonts[1], lists.colours, lists.templates, lists.titles, lists.sizes, lists.layout].map((x) => x.length)).toEqual([15, 9, 12, 12, 10, 10, 7, 7, 9]));
test.each<[string, (l: Lists) => void]>([
  ['templates clear: no English name', (l) => { l.templates[0].name = ['واضح', '']; }],
  ['templates clear: the English name has Arabic letters', (l) => { l.templates[0].name = ['واضح', 'واضح']; }],
  ['templates clear: no font comic', (l) => { l.templates[0].values.fontEn = 'comic'; }],
  ['templates clear: text 7 is not from 8 to 13', (l) => { l.templates[0].values.text = 7; }],
  ['templates clear: no colour #123456', (l) => { l.templates[0].values.colour = '#123456'; }],
  ['templates clear: no choice big for photo', (l) => { l.templates[0].values.photo = 'big' as never; }],
  ['colours #8A7A00: contrast 4.3 is less than 4.5', (l) => { l.colours[0].colour = '#8A7A00'; }],
  ['colours #7A6A00: yellow', (l) => { l.colours[0].colour = '#7A6A00'; }],      // a hue from 40 to 70 degrees
  ['fonts lora: twice', (l) => { l.fonts[1][0].key = 'lora'; }]
])('says: %s', (sentence, change) => expect(broken(change)).toContain(sentence));
test('says which font file is missing', () => { const less = new Set(files); less.delete('ibm-plex-sans-latin-700-italic.woff'); expect(checkFiles(lists, less)).toEqual(['fonts plexe: no file ibm-plex-sans-latin-700-italic.woff']); });
```

- [ ] **Step 3: Run it.** `npx vitest run tests/unit/lists.test.ts`. Expected: FAIL, the module `src/lists` is not found.
- [ ] **Step 4: Move the lists over from `M`** (`KINDS`, `LEVEL`, `SKILL`, `MORE`, `FONTS`, `COLOURS`, `BASE`, `TPLS`, `MONTHS`, `HEADS`, `LAYOUT`, `SIZES`) with the names of the table above, and write the two checks. Each Arabic font needs `arabic` and `latin` in 400 and 700, normal. Each English font needs `latin` in 400 and 700, normal and italic. `latin-ext` is used where it exists; Tajawal and Almarai have none.
- [ ] **Step 5: Run it.** Expected: PASS, 12 tests.
- [ ] **Step 6: Commit.** `start the project with its lists`

### Task 2: What a CV says

**Files:**
- Create: `src/texts.ts`, `src/cv/{rich,dates,shows,look,make,examples}.ts`, `tests/help/cvs.ts`
- Test: `tests/unit/cv.test.ts`

**Interfaces:**
- Consumes: the types and `lists` of Task 1.
- Produces:

```ts
// texts.ts: TX of M without note, dlNote and fileNote. nowP is called present. TextKey: its keys
export const TEXTS: Record<TextKey, Both>;
// rich.ts
export function asText(rich: Rich): string;                       // the words only. Blocks are joined with a space
export function pasted(text: string): { bullet: boolean; text: string }[];
// dates.ts
export function showDate(value: string, lang: Lang, form: Values['dateForm']): string;
export function showRange(item: Item, dates: 1 | 2, lang: Lang, form: Values['dateForm']): string;
// shows.ts
export function kindOf(section: Section): SectionKind;
export function itemShows(item: Item, kind: SectionKind, lang: Lang): boolean;
export function sectionShows(section: Section, lang: Lang): boolean;
export function sectionName(section: Section, lang: Lang): string;    // '' for a section of one's own without a name in this language
// look.ts
export function valuesOf(look: Look): Values;
// make.ts
export function newId(): string;                                  // with crypto.getRandomValues: randomUUID does not exist on http
export function newItem(more?: Partial<Item>): Item;
export function newSection(kind: Kind, more?: Partial<Section>): Section;
export function newCv(template: string): Cv;                      // about, work, education, skills, languages
export function copyCv(cv: Cv): Cv;                               // every id is new
// examples.ts
export const EXAMPLES: Cv[];                                      // ids 'example-1' and 'example-2'. Ids inside them as in M
// tests/help/cvs.ts
export const E1: Cv, E2: Cv;                                      // the two examples
export function longCv(jobs: number): Cv;                         // example 1 with this many jobs
export function named(ar: string, en: string, template?: string): Cv;    // an empty CV with this name. Template clear
export function withJob(more: Partial<Item>): Cv;                 // Sara Adel, only in English, with one job
export function bullets(...lines: (string | Span[])[]): Rich;
export function onlyIn(cv: Cv, lang: Lang): Cv;                   // without the words of the other language
export function noIds(cv: Cv): unknown;
```

- [ ] **Step 1: Write the failing test**

```ts
const job = E1.sections[1].items[1];                              // 2019-08 to 2022-02
test('dates', () => {
  expect([showDate('2024-03', 1, 'my'), showDate('2024-03', 0, 'my'), showDate('2024-03', 0, 'num'), showDate('2024-03', 1, 'y')]).toEqual(['Mar 2024', 'مارس 2024', '03/2024', '2024']);
  expect([showDate('2024', 1, 'my'), showDate('1998-04-12', 1, 'my'), showDate('1998-04-12', 0, 'y'), showDate('', 1, 'my')]).toEqual(['2024', '12 Apr 1998', '12 أبريل 1998', '']);
});
test('from and to', () => {
  expect(showRange(job, 2, 1, 'my')).toBe('Aug 2019 – Feb 2022');
  expect(showRange(job, 2, 0, 'my')).toBe('أغسطس 2019 – فبراير 2022');
  expect(showRange({ ...job, now: true }, 2, 0, 'num')).toBe('08/2019 – حتى الآن');
  expect(showRange({ ...job, from: '2020', to: '2020' }, 2, 1, 'my')).toBe('2020');
  expect(showRange({ ...job, from: '', to: '2020-05' }, 2, 1, 'my')).toBe('May 2020');
  expect(showRange({ ...job, from: '', to: '', now: true }, 2, 1, 'my')).toBe('');
});
test('pasted text becomes lines and bullets', () => {
  expect(pasted('•\tSupervised a tower\r\n· Checked drawings\n\n- 3 schools')).toEqual(['Supervised a tower', 'Checked drawings', '3 schools'].map((text) => ({ bullet: true, text })));
  expect(pasted('Grade: very good\n2019-2022\n-5 degrees')).toEqual(['Grade: very good', '2019-2022', '-5 degrees'].map((text) => ({ bullet: false, text })));
});
test('two columns leave no room for titles in the margin', () => expect(valuesOf({ template: 'soft', changes: { titles: 'margin' } }).titles).toBe('plain'));
test('an unknown template is Clear', () => expect(valuesOf({ template: 'gone', changes: {} })).toEqual(valuesOf({ template: 'clear', changes: {} })));
test('a new CV', () => {
  expect(newCv('clear').sections.map((s) => s.kind)).toEqual(['about', 'work', 'education', 'skills', 'languages']);
  expect([newSection('languages').levels, newSection('skills').levels, newSection('interests').side, newSection('work').side]).toEqual([true, false, true, false]);
});
test('only what is written shows', () => {
  expect(newCv('clear').sections.some((s) => sectionShows(s, 0) || sectionShows(s, 1))).toBe(false);
  expect(sectionShows({ ...E1.sections[1], items: [{ ...job, hidden: true }] }, 1)).toBe(false);
});
test('names of sections', () => {
  expect(sectionName(newSection('work', { name: ['', 'Clinical experience'] }), 1)).toBe('Clinical experience');
  expect(sectionName(newSection('work', { name: ['', 'Clinical experience'] }), 0)).toBe('الخبرة العملية');
  expect([sectionName(newSection('own', { name: ['', 'Patents'] }), 0), sectionName(newSection('own'), 1)]).toEqual(['', '']);
});
test('every text is in both languages, and only there', () => { for (const [key, [ar, en]] of Object.entries(TEXTS)) if (key !== 'lang' && key !== 'like') { expect(ar && en, key).toBeTruthy(); expect(ar.replace(/PDF|JPG|PNG|Safari|Chrome|\{\w+\}/g, ''), key).not.toMatch(/[A-Za-z]/); expect(en, key).not.toMatch(/[\u0600-\u06ff]/); } });
test('a copy shares no id', () => { const ids = (c: Cv) => JSON.stringify(c).match(/"id":"[^"]+"/g)!; expect(ids(copyCv(E1)).some((x) => ids(E1).includes(x))).toBe(false); expect(noIds(copyCv(E1))).toEqual(noIds(E1)); });
```

- [ ] **Step 2: Run it.** `npx vitest run tests/unit/cv.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Write them.** The rules are `day`, `range`, `has`, `secHas`, `secName`, `lookOf`, `EMPTY` and `EXAMPLES` in `M`. `pasted`: a line that starts with `•`, `·`, `▪`, `◦`, `*`, `-` or `–` and then a space or tab, or with `o` and a tab, is a bullet; empty lines go away. The two example photos are drawn once from `pic(...)` in `M` to JPEG 480 × 480, and kept as text in `examples.ts`.
- [ ] **Step 4: Run it.** Expected: PASS.
- [ ] **Step 5: Commit.** `say what a CV holds and shows`

### Task 3: Fonts, the test page and the browser tests

**Files:**
- Create: `src/page/fonts.ts`, `lab.html`, `src/lab.tsx`, `tools/serve.ts`, `public/_headers`, `playwright.config.ts`, `tests/help/lab.ts`
- Test: `tests/unit/fonts.test.ts`, `tests/pdf/fonts.spec.ts`, `tests/e2e/headers.spec.ts`

**Interfaces:**
- Consumes: `lists`, `valuesOf`, `itemShows`, `asText`.
- Produces, in `src/page/fonts.ts`:

```ts
export type FontPart = 'arabic' | 'latin' | 'latin-ext';
export type FontNeed = { key: string; part: FontPart; weight: 400 | 700; italic: boolean };   // key of a font in the list
export const LETTERS: Record<FontPart, string>;                    // the lists below, for unicodeRange
export const COMMON: string;                                       // the Arabic letters that all 12 fonts have
export function needsOf(cv: Cv, lang: Lang): FontNeed[];           // only the files that this page uses
export function stackOf(key: string): string;                      // "'cv-cairo','cv-plex',sans-serif"
export function loadFonts(needs: FontNeed[]): Promise<void>;       // into document.fonts. Throws NeedsInternet
export function bytesOf(need: FontNeed): Promise<ArrayBuffer>;     // loaded once, the same bytes for the page and the PDF
export class NeedsInternet extends Error { name = 'NeedsInternet' }
```

- Produces, in `src/lab.tsx`: `window.lab = { lists, fonts(cv: Cv, lang: Lang): Promise<string[]> }` (loads, and names the loaded faces). Later tasks add to it. In `tests/help/lab.ts`: `lab(page): Promise<void>` opens `/lab.html`.

The lists of letters are fixed. The space is in `arabic` on purpose: the Arabic files hold a space, but no digits.

```
arabic     U+20,U+A0,U+600-6FF,U+750-77F,U+870-88E,U+890-891,U+897-8E1,U+8E3-8FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC
latin      U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD
latin-ext  U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF
COMMON     U+20,U+A0,U+60C,U+61B,U+61F,U+621-63A,U+640-655,U+660-669,U+670,U+6A4
```

- [ ] **Step 1: Write the failing tests**

```ts
// unit
const files = (cv: Cv, lang: Lang) => needsOf(cv, lang).map((n) => `${n.key} ${n.part} ${n.weight}${n.italic ? ' italic' : ''}`).sort();
test('an Arabic page uses the Arabic font for everything', () => expect(files(E2, 0)).toEqual(['cairo arabic 400', 'cairo arabic 700', 'cairo latin 400', 'cairo latin 700']));
test('an English page without Arabic letters loads no Arabic font', () => expect(files(E2, 1)).toEqual(['mont latin 400', 'mont latin 700']));
test('one Arabic word brings the second font', () => expect(files(withJob({ title: ['', 'نيل'] }), 1)).toContain('plex arabic 700'));
test('so does a letter that the chosen Arabic font has not', () => { expect(files(named('گلناز', '', 'dates'), 0)).toContain('plex arabic 700'); expect(files(named('مريم', '', 'dates'), 0)).not.toContain('plex arabic 700'); });
test('Wałęsa needs more letters', () => expect(files(named('', 'Wałęsa'), 1)).toContain('plexe latin-ext 700'));
test('slanted text brings the slanted file', () => expect(files(withJob({ text: [[], bullets([{ text: 'three sites', italic: true }])] }), 1)).toContain('plexe latin 400 italic'));
test('COMMON is true for the real files', () => { for (const f of lists.fonts[0]) for (const w of [400, 700]) expect(lettersOutside(COMMON, fileOf(f, 'arabic', w)), f.family).toEqual([]); });   // both helpers in the test, with fontkit
// browser, in Chrome and Safari
test('the page draws with our files', async ({ page }) => { await lab(page); expect(await page.evaluate((cv) => window.lab.fonts(cv, 0), E2)).toEqual(['cv-cairo 400', 'cv-cairo 700']); });
test('nothing comes from another address', async ({ page }) => { const urls: string[] = []; page.on('request', (r) => urls.push(r.url())); await lab(page); expect(urls.filter((u) => !u.startsWith('http://localhost:4173/') && !/^(data|blob):/.test(u))).toEqual([]); });
test('every answer has the rules', async ({ request }) => {
  const h = (await request.get('/lab.html')).headers();
  expect(h['content-security-policy']).toBe("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  expect([h['x-content-type-options'], h['referrer-policy'], h['x-robots-tag']]).toEqual(['nosniff', 'no-referrer', 'noindex']);
  const [asset] = (await (await request.get('/lab.html')).text()).match(/\/assets\/[^"]+/)!; expect((await request.get(asset)).headers()['cache-control']).toBe('public, max-age=31556952, immutable');
});
```

- [ ] **Step 2: Run the first group.** `npx vitest run tests/unit/fonts.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Write `fonts.ts`.** Addresses of the files: `import.meta.glob('/node_modules/@fontsource/*/files/*-{arabic,latin,latin-ext}-{400,700}-{normal,italic}.woff', { query: '?url', import: 'default', eager: true, exhaustive: true })`, cut down to the fonts of the list. The `.woff` files are used as they are, because their licence does not allow a changed file under the same name. Add the faces in the order latin-ext, latin, arabic: the browser looks into the last one first. Own family names (`cv-` and the key) keep them apart from the letters of the screens. The bytes are kept in `caches` where the browser has it (not on http).
- [ ] **Step 4: Write `_headers`, `tools/serve.ts` and `playwright.config.ts`.** `_headers`: the rules of the test above, for `/*`, and for `/assets/*` only the last one. Playwright: `workers: 4`, `webServer: { command: 'node tools/serve.ts dist-test --port 4173', url: 'http://localhost:4173/lab.html' }`, `use: { baseURL: 'http://localhost:4173', locale: 'en-US', serviceWorkers: 'block' }`, and the projects `chrome` (Desktop Chrome), `safari` (Desktop Safari), `android` (Pixel 7), `iphone` (iPhone 14). `tests/pdf` runs in the first two. The test browsers: `npx playwright install chromium webkit`.
- [ ] **Step 5: Run all.** `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 6: Commit.** `load the fonts of a CV from our own files`

### Task 4: The CV page

**Files:**
- Create: `src/page/{Pages.tsx,Section.tsx,Head.tsx,icons.tsx,breaks.ts,page.css}`, `tests/help/page.ts`, `tests/pdf/cuts.json`
- Modify: `src/lab.tsx`
- Test: `tests/unit/breaks.test.ts`, `tests/pdf/page.spec.ts`

**Interfaces:**
- Consumes: `valuesOf`, `sectionShows`, `itemShows`, `sectionName`, `showRange`, `stackOf`, `needsOf`, `loadFonts`.
- Produces:

```ts
// breaks.ts
export type Piece = { top: number; bottom: number; tied?: true; glue?: true };   // tied: stays with the next one. glue: stays with the one before
export type Cut = { top: number; high: number; up: number; down: number };       // a window on the long column. up, down: free room at its edges
export function place(pieces: Piece[], high: number): number[];                  // the page of each piece
export function cuts(pieces: Piece[], high: number): Cut[];
export function measure(column: HTMLElement, scale: number, high: number): Piece[];
// Pages.tsx
export function Pages(p: { cv: Cv; lang: Lang; scale: number; open?: Part | null; pick?: (part: Part) => void; guides?: true; onReady?: (pages: number) => void }): ReactNode;   // guides: page numbers, and the grey places of an empty CV. Only in the editor
export function Small(p: { cv: Cv; lang: Lang; width: number; template?: string }): ReactNode;   // the first page, for small pictures
// tests/help/page.ts, without any code of src/pdf
export function show(page: Page, cv: Cv, lang: Lang): Promise<void>;             // draws it in the lab at scale 1, and waits for onReady
export function pageWords(page: Page): Promise<string[][]>;                      // the words that can be seen on each page: header, main column, side column
export function allWords(page: Page): Promise<string[]>;                         // the words of the header and the long columns, before the cuts
export function outside(page: Page): Promise<string[]>;                          // words that reach over the margins or out of their column
```

  In the page: `.pages > .pg[data-page] > .sheet`; `data-part` on what opens a form; `data-piece` on what must not be cut. The lab gets `show(cv, lang, scale?)` and `starts(): number[][]`, for each column the first piece of every page.

- [ ] **Step 1: Write the failing test of the page breaks**

```ts
const rows = (n: number, more: Record<number, Partial<Piece>> = {}, gap = 0): Piece[] => Array.from({ length: n }, (_, k) => ({ top: k * (100 + gap), bottom: k * (100 + gap) + 100, ...more[k] }));
test('fills page after page', () => expect(place(rows(10), 300)).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2, 3]));
test('a title goes with what follows', () => expect(place(rows(6, { 2: { tied: true } }), 300)).toEqual([0, 0, 1, 1, 1, 2]));
test('the last two bullets stay together', () => expect(place(rows(5, { 4: { glue: true } }), 400)).toEqual([0, 0, 0, 1, 1]));
test('a page takes 2 pixels more, not 3', () => { expect(place([{ top: 0, bottom: 150 }, { top: 150, bottom: 302 }], 300)).toEqual([0, 0]); expect(place([{ top: 0, bottom: 150 }, { top: 150, bottom: 303 }], 300)).toEqual([0, 1]); });
test('something too tall does not stop the rest', () => expect(place([{ top: 0, bottom: 900 }, { top: 900, bottom: 1000 }], 300)).toEqual([0, 1]));
test('windows', () => {
  expect(cuts(rows(4, {}, 10), 210)).toEqual([{ top: 0, high: 210, up: 6, down: 5 }, { top: 220, high: 210, up: 5, down: 6 }]);
  expect(cuts([], 300)).toEqual([{ top: 0, high: 0, up: 6, down: 6 }]);
});
```

- [ ] **Step 2: Run it.** `npx vitest run tests/unit/breaks.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Write `breaks.ts`**

```ts
export function place(pieces: Piece[], high: number): number[] {
  const page: number[] = [], free = (i: number) => !pieces[i - 1].tied && !pieces[i].glue;
  for (let start = 0, n = 0; start < pieces.length; n++) {
    const top = n ? pieces[start].top : 0; let end = start;
    while (end < pieces.length && pieces[end].bottom - top <= high + 2) end++;      // 2 pixels: the engines differ by parts of a pixel
    if (end < pieces.length) { let j = end; while (j > start && !free(j)) j--; end = j > start ? j : Math.max(end, start + 1); }
    while (start < end) { page.push(n); start++; }
  }
  return page;
}
```

`up` and `down` are half of the space to the next piece, at most 6 and never below 0; 6 at the ends. `measure` gives one piece for each `data-piece`. A paragraph gives one piece for each line, with `glue` on its second and its last line. Any other piece taller than `high` (a very long bullet, 150 skills) is also cut between its lines.

- [ ] **Step 4: Run it.** Expected: PASS, 6 tests.
- [ ] **Step 5: Write the failing tests of the page**

```ts
const same = async (page: Page) => expect((await pageWords(page)).flat().sort()).toEqual((await allWords(page)).sort());      // nothing is lost or doubled by a cut
for (const lang of [0, 1] as Lang[]) for (const { key } of lists.templates)
  test(`${key} ${lang}`, async ({ page }) => {
    const cv = { ...longCv(24), look: { template: key, changes: {} } }; await lab(page); await show(page, cv, lang); await same(page);
    expect(await outside(page)).toEqual([]);
    for (const x of cv.sections[1].items) expect((await allWords(page)).join(' ')).toContain(x.title[lang]);
    expect(await page.evaluate(() => window.lab.starts())).toEqual(stored[`${key} ${lang}`]);            // tests/pdf/cuts.json, one file for both engines
  });
test('one bullet longer than a page', async ({ page }) => {
  await lab(page); await show(page, withJob({ text: [[], bullets('word '.repeat(1800).trim())] }), 1); await same(page);
  expect((await pageWords(page)).flat().filter((w) => w === 'word').length).toBe(1800);
});
test('a word of 90 letters and a long link wrap', async ({ page }) => { await lab(page); await show(page, withJob({ link: 'example.com/' + 'a'.repeat(200), text: [[], bullets('W'.repeat(90))] }), 1); expect(await outside(page)).toEqual([]); });
test('one new line in the list is a new template', async ({ page }) => {
  await lab(page); await page.evaluate(() => { window.lab.lists.templates.push({ key: 'new', name: ['جديد', 'New'], values: { columns: 2, sideColour: 'soft', colour: '#0B5A4A' } }); });
  await show(page, { ...E1, look: { template: 'new', changes: {} } }, 1); await expect(page.locator('.sheet .back.soft')).toHaveCount(1); await same(page);
});
test('a screen reader meets the text once', async ({ page }) => { await lab(page); await show(page, longCv(24), 1); expect(await page.locator('.pg').count()).toBeGreaterThan(2); await expect(page.locator('.pg:not([aria-hidden])')).toHaveCount(1); });
```

- [ ] **Step 6: Run them.** `npm run e2e -- tests/pdf/page.spec.ts`. Expected: FAIL, `lab.show` is missing.
- [ ] **Step 7: Write the page.** Move `Pages`, `Head`, `Contacts`, `Section`, `List`, `entry`, `plan`, `ICON` and the CSS after "the CV page" over from `M`, with these changes:
  - The content stands in one tall column. Each page is a window on it: a box with `overflow: hidden`, from `cut.top - up` to `cut.top + high + down`, and the column inside moved with `translateY(-cut.top)`. No CSS columns: the two engines break them at different places (67 of 200 CVs).
  - The short line, the two lines beside a centred title, and the points of lists are real elements, not `::before`, `::after` or `::marker`. Only then can the PDF part find them.
  - `font-synthesis: none` and `text-size-adjust: 100%` on `.sheet`.
  - A section of one's own without a name has no title. The old font stays until the new one is loaded.
  - The windows after the first one, and the small pictures, are `aria-hidden`. A small picture is a white sheet until it is near the screen and its fonts are loaded, and also when it cannot be drawn.
- [ ] **Step 8: Make `cuts.json` once in Chrome, then run in both.** Expected: PASS in `chrome` and `safari`, with the same file. Look at the 20 pages beside the model.
- [ ] **Step 9: Commit.** `draw the CV page with our own page breaks`

### Task 5: The letter writer

**Files:**
- Create: `src/pdf/letters.ts`, `tests/help/pdf.ts`
- Test: `tests/unit/letters.test.ts` (in Node, with the real font files)

**Interfaces:**
- Produces:

```ts
// src/pdf/letters.ts
export function letterWriter(doc: PDFKit.PDFDocument, font: Font): {
  draw(text: string, x: number, y: number, size: number, rtl: boolean, space: boolean): void;   // y: the line that the letters stand on. space: a real space follows
  hidden(text: string, x: number, y: number, size: number, width: number, rtl: boolean): void;  // codes without a drawing, for Task 6
  close(): void;                                                                                 // writes the font into the file
};
// tests/help/pdf.ts
export function words(pdf: Uint8Array): Promise<string[][]>;      // pdf.js, for each page, in order. A gap wider than 0.8 points between two texts on one line is a space. Marks and format characters are left out
export function letters(pdf: Uint8Array): Promise<string[]>;      // PDFium, for each page its letters in sorted order, without spaces, marks and brackets
export function lettersOf(words: string[]): string;               // the same form, from words
export function widths(pdf: Uint8Array): Promise<number[]>;       // pdf.js, the width of each text in points
export function links(pdf: Uint8Array): Promise<string[]>;  export function about(pdf: Uint8Array): Promise<{ title: string; lang: string; producer: string; creator: string }>;
export function picture(pdf: Uint8Array, page: number): Promise<PNG>;   // 794 × 1123
export function difference(a: PNG, b: PNG): number;               // both blurred by 1 pixel; the part of the points where a colour differs by more than 70 of 255
```

The rules, found in [the trial](2026-12-25-pdf-trial/README.md). Its code shows each of them:

1. Every code in the PDF is one letter, and as wide as this letter on the page: a Type0 font with `Identity-H`, its own `CIDToGIDMap`, `ToUnicode` for each code, and `W` with 2 decimals.
2. A joined drawing such as لا is one drawing and one empty code. Its room is shared between them.
3. Dots and marks that the font moves, and drawings without a letter, are drawn as shapes. Their room goes to the letter before them.
4. Right-to-left text is laid out with `font.layout(text, [], 'arab', null, 'rtl')`, and its codes are written from left to right. `(` is drawn mirrored and keeps its own code.
5. A space at the end of a text is 0.28 of the letter size. In right-to-left text it stands at the left end, and the start moves back by it.

- [ ] **Step 1: Write the failing test**

```ts
// one(file, text, rtl): the bytes of a PDF with one page and one draw() at size 20, without a space at the end. open(file): the font, with fontkit
test.each<[string, string, boolean, string[]]>([
  ['cairo-arabic', 'الإشراف على تنفيذ برج سكني', true, ['الإشراف', 'على', 'تنفيذ', 'برج', 'سكني']],
  ['amiri-arabic', 'لا لأنّ الأول والحضّانات', true, ['لا', 'لأن', 'الأول', 'والحضانات']],
  ['noto-naskh-arabic-arabic', 'مدرسة ثانوية، بنات', true, ['مدرسة', 'ثانوية،', 'بنات']],
  ['eb-garamond-latin', 'Office of affairs (PMP)', false, ['Office', 'of', 'affairs', '(PMP)']]
])('%s gives back every letter in order', async (file, text, rtl, expected) => {
  const pdf = await one(file, text, rtl); expect((await words(pdf)).flat()).toEqual(expected); expect(await letters(pdf)).toEqual([lettersOf(expected)]);
  const font = open(file); expect((await widths(pdf)).reduce((a, b) => a + b)).toBeCloseTo(font.layout(text).advanceWidth / font.unitsPerEm * 20, 1);      // the codes are as wide as the text
});
```

- [ ] **Step 2: Run it.** `npx vitest run tests/unit/letters.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Write `letterWriter`** and the helpers. If `@types/pdfkit` does not know `import { PDFDocument } from 'pdfkit'`, declare it in `src/pdf/pdfkit.d.ts`.
- [ ] **Step 4: Run it.** Expected: PASS, 4 tests.
- [ ] **Step 5: Commit.** `write Arabic letters that programs can read`

### Task 6: From the page to the PDF

**Files:**
- Create: `src/pdf/{read,write,index}.ts`, `tests/help/same.ts`
- Modify: `src/lab.tsx` (`lab.pdf(cv, lang): Promise<string>`, base64)
- Test: `tests/pdf/pdf.spec.ts`

**Interfaces:**
- Consumes: `Pages`, `needsOf`, `loadFonts`, `bytesOf`, `LETTERS`, `letterWriter`.
- Produces:

```ts
// read.ts. Places are pixels from the corner of the page
export type Mark =
  | { kind: 'text'; text: string; x: number; y: number; width: number; size: number; rtl: boolean; space: boolean; colour: string; font: FontNeed | null; css: string }
  | { kind: 'box'; x: number; y: number; width: number; height: number; round: number; fill?: string; border?: { width: number; colour: string } }
  | { kind: 'photo'; x: number; y: number; width: number; height: number; round: number; src: string }
  | { kind: 'lines'; x: number; y: number; scale: number; paths: string[]; width: number; colour: string }
  | { kind: 'link'; x: number; y: number; width: number; height: number; to: string };
export function readPage(sheet: HTMLElement): Mark[];
// write.ts
export function writePdf(pages: Mark[][], info: { title: string; lang: 'ar' | 'en' }): Promise<Blob>;
// index.ts, always loaded with import()
export function makePdf(cv: Cv, lang: Lang): Promise<Blob>;       // throws NeedsInternet when a font is missing
// tests/help/same.ts
export function same(page: Page, cv: Cv, lang: Lang, look?: boolean): Promise<Uint8Array>;   // draws, makes the PDF, compares. sheetPicture: Playwright's own picture of one page
```

- [ ] **Step 1: Write the failing tests**

```ts
export async function same(page: Page, cv: Cv, lang: Lang, look = true) {
  await show(page, cv, lang); const pdf = Buffer.from(await page.evaluate(([c, l]) => window.lab.pdf(c, l), [cv, lang] as const), 'base64'), drawn = await pageWords(page);
  expect(await words(pdf)).toEqual(drawn);                               // the same words, in the same order, on the same pages
  expect(await letters(pdf)).toEqual(drawn.map(lettersOf));
  if (look) for (const n of drawn.keys()) expect(difference(await sheetPicture(page, n), await picture(pdf, n))).toBeLessThan(0.003);
  return pdf;
}
for (const lang of [0, 1] as Lang[]) for (const { key } of lists.templates) for (const cv of [E1, E2, longCv(24)])
  test(`${key} ${lang} ${cv.id} ${cv.sections[1].items.length}`, async ({ page, browserName }) => { await lab(page); await same(page, { ...cv, look: { template: key, changes: {} } }, lang, !(browserName === 'webkit' && key === 'compact')); });
for (const lang of [0, 1] as Lang[]) for (const font of lists.fonts[lang])
  test(`${font.key} in all templates`, async ({ page }) => { await lab(page); for (const { key } of lists.templates) await same(page, { ...E1, look: { template: key, changes: { [lang ? 'fontEn' : 'fontAr']: font.key } } }, lang, false); });
test('email and links can be tapped', async ({ page }) => { await lab(page); expect(await links(await same(page, E1, 1))).toEqual(['mailto:mariam@example.com', 'https://linkedin.com/in/example']); });
test('title and language, and no maker', async ({ page }) => { await lab(page); expect(await about(await same(page, E1, 0))).toEqual({ title: 'مريم حسن', lang: 'ar', producer: '', creator: '' }); });
test('letters that no font has', async ({ page }) => { await lab(page); await same(page, named('', 'Zoë 😀 Русский ✓'), 1); });      // Review Focus 3
test('slanted, strong, and Arabic inside an English line', async ({ page }) => { await lab(page); await same(page, withJob({ text: [[], bullets([{ text: 'Led ' }, { text: 'three sites', italic: true }, { text: ' for ' }, { text: 'شركة النيل', bold: true }, { text: ' (PMP), 2024' }])] }), 1); });
test('without internet and without the font it says so', async ({ page, context }) => { await lab(page); await context.setOffline(true); expect(await page.evaluate((cv) => window.lab.pdf(cv, 0).catch((e) => e.name), E2)).toBe('NeedsInternet'); });
```

  The Safari test browser on Windows draws Noto Naskh Arabic (template `compact`) at jumping heights, and the PDF is right. So that picture is compared in Chrome only, and looked at on an iPhone in Task 7.

- [ ] **Step 2: Run them.** `npm run e2e -- tests/pdf/pdf.spec.ts`. Expected: FAIL, `lab.pdf` is missing.
- [ ] **Step 3: Write `readPage`.** `read-page.js` of the trial shows how. A text is split where the line, the direction or the font file changes. Order: header, contacts, main column, side column; contacts that stand in the side column come first there, but are read right after the header. The line that letters stand on comes from an empty inline block beside an `x` in the same font. The font file of a letter: the families of `font-family` in order, in each one arabic, latin, latin-ext, and the first file of this page whose list and font have the letter. A space goes to the file of the letter before it.
- [ ] **Step 4: Write `writePdf` and `makePdf`.** `new PDFDocument({ font: null, autoFirstPage: false, margin: 0, lang, displayTitle: true, pdfVersion: '1.7', info: { Title: title, Producer: '', Creator: '' } })`, scale 595.28 / 794. The title is the name, or the word CV (السيرة الذاتية) without one. A text with `font: null` is drawn on a canvas at 3 times its size with its `css` font, put in as a picture, and written again with `hidden(...)`. A JPEG photo goes in as it is. A link without `http://` or `https://` gets `https://`. `makePdf` draws `Pages` at scale 1 outside the screen (`aria-hidden`, `inert`), waits for `onReady` and the photo, reads, writes and removes it.
- [ ] **Step 5: Run them in both engines.** Expected: PASS. In the trial the largest picture difference was 0.0020.
- [ ] **Step 6: Commit.** `make the PDF from the drawn page`

### Task 7: The trial on real phones

**Files:**
- Modify: `lab.html`, `src/lab.tsx`
- Create: `docs/ui-ux/04-phone-trial.md`

- [ ] **Step 1: Give the test page buttons, in Arabic, for the owner:** template, font, language, one PDF, two PDFs with one tap, a word that is saved in IndexedDB and shown after a reload, and a line with `navigator.userAgent`.
- [ ] **Step 2: Open it on phones.** On the same Wi-Fi: `npm run build:test`, then `npm run serve -- dist-test --host`. Windows may ask to allow Node on the network; the owner decides. For links inside apps: the owner uploads the folder `dist-test` to their own Cloudflare account (dash.cloudflare.com, Workers & Pages, Create application, Drag and drop your files), and sends the link to themselves.
- [ ] **Step 3: The owner tries this on an Android phone and an iPhone.** Claude writes each answer into `04-phone-trial.md`:

| Try | It is right when |
|---|---|
| PDF of both examples, in both languages, templates Clear, Colour column and Compact | It looks like the page. Letters join. Compact (Noto Naskh) has even lines on the iPhone |
| Copy a line of Arabic and one of English out of the PDF, and paste it in a message | The words have the right order |
| Two PDFs with one tap | Both files arrive. If not: Task 14 shows one button for each file |
| Save a word, close the browser, open it again | The word is there |
| Tap the link inside WhatsApp, Facebook, Instagram and other apps in use, and do the same | Note for each app: saves or not, downloads or not. This is the list for `device.ts` in Task 10 |
| Type digits with the Arabic keyboard | Note which signs come |

- [ ] **Step 4: Commit.** `the trial on real phones`

> **STOP A.** If the Arabic PDF is wrong on a phone, repair it and try once more. If it is still wrong, stop and ask the owner. The next tries are react-pdf, then Typst.
>
> **STOP B.** Go on with stage 2 only when 5 friends have tried the model and a person who reads both languages has checked the texts (also the new ones in Task 10), or when the owner says to go on.

---

## Stage 2: the website

In the browser tests of tasks 9 to 17, each line of a table is one test, with this name. Words in quotes are the exact names of buttons and texts. `kept` and the other helpers are in Task 10. Without another word, a test runs in all 4 projects, in English.

### Task 8: The rules for two languages, and the saved file

**Files:**
- Create: `src/cv/{rules,file}.ts`
- Modify: `tests/help/cvs.ts`
- Test: `tests/unit/{rules,file}.test.ts`

**Interfaces:**
- Produces:

```ts
// rules.ts
export function mark<P extends Me | Section | Item>(now: P, start: P, lang: Lang): P;   // after words of `lang` changed. start: the same part when its form opened
export function confirm<P extends { check: Both<boolean> }>(part: P, lang: Lang): P;    // "Yes, it is right"
export function setListWord(item: Item, lang: Lang, value: string): Item;               // one skill, language or interest
export function missing(cv: Cv, lang: Lang): Part[];                                    // in the order of the screen
export function written(cv: Cv, lang: Lang): boolean;                                   // is this language on the CV at all
export function setTemplate(look: Look, key: string): Look;
export function tidy(cv: Cv, open?: Part): Cv;                                          // takes out empty entries, but not in the section whose form is open. The same object when there are none
export function digits(text: string): string;                                           // ٠-٩ and ۰-۹ become 0-9
// file.ts
export function toFile(cv: Cv): string;                                                  // { app: 'cv', version: 1, cv }
export function fromFile(text: string): Cv | null;                                       // with new ids. null: not a saved CV
export function fileName(cv: Cv, what: 'Arabic' | 'English' | 'edit'): string;
// tests/help/cvs.ts
export const HALF: Cv;     // example 1 without the English words of the job title, the first job (w1), the degree (e1), the third skill (s3) and the project, and the project is hidden
```

- [ ] **Step 1: Write the failing tests**

```ts
// rules
const E = E1.sections[1].items[0], skills = E1.sections[5];
const write = (now: Item, start: Item, lang: Lang, v: string) => mark<Item>({ ...now, title: lang ? [now.title[0], v] : [v, now.title[1]] }, start, lang);
const setSkill = (n: number, v: string): Section => ({ ...skills, items: skills.items.map((x, k) => (k === n ? setListWord(x, 0, v) : x)) });
test('a changed text marks the other language', () => {
  const e = write(E, E, 0, 'مهندسة تنفيذ'); expect(e.check).toEqual([false, true]); expect(confirm(e, 1).check).toEqual([false, false]);
  expect(write(e, E, 0, E.title[0]).check).toEqual([false, false]);                                          // the old words are back
});
test('the first words of a language are not a change', () => { const start = onlyIn(E1, 0).sections[1].items[0]; let now = start; for (const v of ['S', 'Si', 'Site']) now = write(now, start, 1, v); expect(now.check).toEqual([false, false]); });
test('the answer to a mark makes no new mark', () => { const m: Item = { ...E, check: [false, true] }; expect(write(m, m, 1, 'Senior site engineer').check).toEqual([false, false]); });
test('bold is not a change', () => { const bold = E.text[0].map((b) => ({ ...b, spans: b.spans.map((s) => ({ ...s, bold: true as const })) })); expect(mark<Item>({ ...E, text: [bold, E.text[1]] }, E, 0).check).toEqual([false, false]); });
test('a changed skill marks the list, a copied word does not', () => { expect(mark(setSkill(2, 'قيادة الفرق'), skills, 0).check).toEqual([false, true]); expect(mark(setSkill(0, 'Civil 3D'), skills, 0).check).toEqual([false, false]); });
test('AutoCAD goes to both, until the other one is changed', () => {
  let x = newItem(); for (const v of ['A', 'Auto', 'AutoCAD']) x = setListWord(x, 0, v); expect(x.title).toEqual(['AutoCAD', 'AutoCAD']);
  x = setListWord(x, 1, 'AutoCAD 2024'); expect(setListWord(x, 0, 'أوتوكاد').title).toEqual(['أوتوكاد', 'AutoCAD 2024']);
  expect(setListWord(newItem(), 1, 'Teamwork').title).toEqual(['', 'Teamwork']);                             // never from English to Arabic
});
test('copied words alone are not an English CV', () => { const cv = { ...named('مريم', ''), sections: [newSection('skills', { items: [newItem({ title: ['Revit', 'Revit'] })] })] }; expect([written(cv, 0), written(cv, 1)]).toEqual([true, false]); });
test('what is missing', () => {
  expect(missing(HALF, 1)).toEqual(['me', 'i:a2:w1', 'i:a4:e1', 's:a6']); expect(missing(HALF, 0)).toEqual([]);
  const own = newSection('own', { id: 'x', name: ['براءات', ''], items: [newItem({ id: 'y', title: ['أ', 'A'] })] }); expect(missing({ ...named('', ''), sections: [own] }, 1)).toEqual(['i:x:y']);      // its name is written in that form
});
test('a new template keeps only letters, sizes, spaces, colour, date form and photo', () => {
  expect(Object.keys(setTemplate({ template: 'clear', changes: { ...lists.base } }, 'band').changes).sort()).toEqual(['colour', 'dateForm', 'fontAr', 'fontEn', 'gap', 'headFontAr', 'headFontEn', 'line', 'marginX', 'marginY', 'namePlus', 'photo', 'text', 'titlePlus']);
});
test('empty entries go away', () => { const cv = structuredClone(E1); cv.sections[1].items.push(newItem({ id: 'n' })); expect(tidy(cv)).toEqual(E1); expect(tidy(cv, 'i:a2:n')).toBe(cv); expect(tidy(E1)).toBe(E1); });
test('digits', () => expect(digits('٠١٠٠ ٥٥٥ ۰۱۳۴')).toBe('0100 555 0134'));
// file
const changed = (fn: (file: any) => void) => { const f = JSON.parse(toFile(E1)); fn(f); return JSON.stringify(f); };
test('a file gives back the same CV with new ids', () => { const back = fromFile(toFile(E1))!; expect(noIds(back)).toEqual(noIds(E1)); expect(back.id).not.toBe(E1.id); });
test.each(['', 'hello', '{}', '[]', toFile(E1).slice(0, -5), changed((f) => { f.version = 2; }), changed((f) => { f.cv.me.photo = 'https://x.example/a.jpg'; }), changed((f) => { f.cv.sections[0].kind = 'spy'; }),
  changed((f) => { f.cv.sections[1].items[0].level = '9'; }), changed((f) => { f.cv.sections[1].items[0].title = ['a']; }), changed((f) => { f.cv.sections[1].items[0].from = 'May'; })])('refuses file %#', (text) => expect(fromFile(text)).toBeNull());
test('takes only what a CV has', () => expect(noIds(fromFile(changed((f) => { f.cv.me.extra = f.cv.extra = 1; }))!)).toEqual(noIds(E1)));
test('a look that we do not have', () => expect(fromFile(changed((f) => { f.cv.look = { template: 'gone', changes: { colour: 'url(//x.example)', text: 500, fontAr: 'cairo' } }; }))!.look).toEqual({ template: 'clear', changes: { fontAr: 'cairo' } }));
test('names of files', () => {
  expect([fileName(E1, 'Arabic'), fileName(E1, 'English'), fileName(E1, 'edit')]).toEqual(['Mariam-Hassan-CV-Arabic.pdf', 'Mariam-Hassan-CV-English.pdf', 'Mariam-Hassan-CV-for-editing.json']);
  expect([fileName(named('مريم', ''), 'Arabic'), fileName(named('', 'Zoë  O’Neil '), 'English')]).toEqual(['CV-Arabic.pdf', 'Zoe-O-Neil-CV-English.pdf']);
});
```

- [ ] **Step 2: Run them.** `npx vitest run tests/unit/rules.test.ts tests/unit/file.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Write the functions.** `mark`: the own mark goes off. The other one goes on when three things are true: the own mark was off at `start`, some words of `lang` were written at `start` and are different now, and the part has words in the other language. If not, it stays as at `start`. Words are compared with `asText`. For skills, languages and interests the part is the whole list, and a word whose copy changed with it does not count. In `M` this is `marked`. The rest is `gaps`, `anyWords`, `template`, `tidyUp` and the field of `ListForm` in `M`. `fromFile` builds a new CV field by field.
- [ ] **Step 4: Run them.** Expected: PASS.
- [ ] **Step 5: Commit.** `rules for two languages and the saved file`

### Task 9: Undo and saving

**Files:**
- Create: `src/state/{history,store,app}.ts`
- Modify: `src/lab.tsx` (`lab.app(): Promise<App>`, with `openStore()` and English)
- Test: `tests/unit/state.test.ts`, `tests/e2e/store.spec.ts`

**Interfaces:**
- Consumes: Tasks 2 and 8.
- Produces:

```ts
// history.ts
export type History = { now: Cv; past: Cv[]; next: Cv[]; tag: string; turn: number };   // turn grows when words changed without typing (Undo, Redo, another window): the open fields are then drawn again
export function begin(cv: Cv): History;
export function change(h: History, make: (now: Cv) => Cv, tag?: string): History;       // the same tag again is the same step
export function amend(h: History, make: (now: Cv) => Cv): History;                      // not a step. If the last step changed nothing after all, that step goes away
export function undo(h: History): History;  export function redo(h: History): History;
// store.ts
export type Saved = { id: string; order: number; version: 1; cv: Cv };                  // the smallest order stands first
export type Store = { kept: boolean; all(): Promise<Saved[]>; put(saved: Saved): Promise<void>; remove(id: string): Promise<void>; onOther(fn: (id: string) => void): void };
export function openStore(): Promise<Store>;                                            // the database 'cvs' with one table 'cvs'. If the browser refuses: memoryStore()
export function memoryStore(): Store;                                                   // kept: false
// app.ts
export type State = { lang: Lang; saved: Saved[]; bin: Saved[]; open: History | null; kept: boolean; notice: null | { text: TextKey; undo?: true } };
export type App = {
  get(): State; on(fn: () => void): () => void; settled(): Promise<void>;               // settled: everything is written
  setLang(lang: Lang): void; tell(notice: State['notice']): void;
  create(template: string): string; add(cv: Cv): string; copy(id: string): void; remove(id: string): void; bringBack(): void; emptyBin(): void;
  openCv(id: string): void; closeCv(): void; change(make: (now: Cv) => Cv, tag?: string): void; amend(make: (now: Cv) => Cv): void; undo(): void; redo(): void };
export function createApp(store: Store, lang: Lang): Promise<App>;
```

- [ ] **Step 1: Write the failing tests**

```ts
// unit
const name = (v: string) => (cv: Cv): Cv => ({ ...cv, me: { ...cv.me, name: [cv.me.name[0], v] } }), good = (): Store => ({ ...memoryStore(), kept: true });
test('typing in one field is one step, and Undo gives back exactly the same CV', () => { let h = begin(E1); for (const v of ['M', 'Ma', 'Mar']) h = change(h, name(v), 'name'); expect(h.past.length).toBe(1); expect(undo(h).now).toBe(E1); expect(redo(undo(h)).now).toBe(h.now); });
test('80 steps', () => { let h = begin(E1); for (let n = 0; n < 100; n++) h = change(h, name('n' + n)); expect(h.past.length).toBe(80); });
test('a step that changed nothing after all goes away', () => { const cv = newCv('clear'); const h = amend(change(begin(cv), (c) => ({ ...c, sections: c.sections.map((s) => (s.kind === 'work' ? { ...s, items: [newItem()] } : s)) })), tidy); expect(h.now).toEqual(cv); expect(h.past).toEqual([]); });
test('an example never changes: the first change makes a copy', async () => {
  const a = await createApp(good(), 1); a.openCv('example-1'); a.change(name('Sara')); const { saved, open } = a.get();
  expect(EXAMPLES[0].me.name[1]).toBe('Mariam Hassan'); expect(saved.map((s) => s.cv.me.name[1])).toEqual(['Sara']);
  expect(open!.now.id).toBe(saved[0].id); expect(open!.now.sections[0].id).toBe(EXAMPLES[0].sections[0].id);            // so the open form stays open
});
test('a new CV first, a copy after its original, a deleted one back in its place', async () => {
  const s = good(), a = await createApp(s, 1), ids = () => a.get().saved.map((x) => x.id), [A, B, C] = ['A', 'B', 'C'].map((n) => a.add(named('', n))); expect(ids()).toEqual([C, B, A]);
  a.copy(B); const four = ids(); expect([four[0], four[1], four[3]]).toEqual([C, B, A]);
  a.remove(B); await a.settled(); expect((await s.all()).map((x) => x.id)).not.toContain(B); a.bringBack(); expect(ids()).toEqual(four);
  a.remove(B); a.emptyBin(); a.bringBack(); expect(ids()).not.toContain(B);
});
test('the last of many fast changes is what is kept', async () => {
  const s = good(); let n = 0; const a = await createApp({ ...s, put: async (x) => { await new Promise((r) => setTimeout(r, n++ ? 0 : 50)); await s.put(x); } }, 1);      // the first write is the slowest
  a.openCv(a.create('clear')); for (const v of ['1', '2', '3', '4', '5']) a.change(name(v), 'name'); await a.settled(); expect((await s.all())[0].cv.me.name[1]).toBe('5');
});
test('a write that fails is said', async () => { const a = await createApp({ ...good(), put: () => Promise.reject(new Error('full')) }, 1); a.create('clear'); await a.settled(); expect(a.get().kept).toBe(false); });
```

| Browser test, with `lab.app()` | Steps | Result |
|---|---|---|
| two windows | Two pages of one context, the same new CV open in both. The first changes the name to Sara. Then `undo` in the second | The second has Sara. Then both have an empty name |
| after closing the browser | `chrome`, `launchPersistentContext`. Add E1, E2 and `longCv(24)`, `settled`, close, open again | 3 CVs, and `saved` is `toEqual` to before |
| a browser that refuses to save | `indexedDB.open` throws. `create('clear')` | `kept` is false, `saved` has 1 CV |

- [ ] **Step 2: Run them.** `npx vitest run tests/unit/state.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Write the three files.** `store` uses `idb`, and a `BroadcastChannel('cvs')` tells the other windows which CV changed. A change from another window is one step in the open history. A CV that was deleted in another window stays open here, and the next change saves it again. Every change is written at once, one after the other. On the first change ask `navigator.storage?.persist?.()`.
- [ ] **Step 4: Run both groups.** Expected: PASS.
- [ ] **Step 5: Commit.** `undo and saving`

### Task 10: The list of CVs and the templates

**Files:**
- Create: `src/state/{places,device}.ts`, `src/screens/{App,Home,Pick,parts}.tsx`, `src/screens/screens.css`, `tests/help/app.ts`
- Modify: `src/main.tsx`, `src/texts.ts`
- Test: `tests/unit/device.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `App`, `Small`, `fromFile`.
- Produces:

```ts
// places.ts. A place is kept in history.state, never in the address
export type Place = { screen: 'home' | 'pick' | 'edit'; cv?: string; tab?: 'content' | 'design' | 'preview'; open?: Part; lit?: Part; sheet?: 'add' | 'download' };   // lit: blue in Preview
export function usePlace(): { place: Place; go(place: Place): void; swap(place: Place): void; back(): void };      // go adds a step for Back, swap does not
// device.ts
export function inApp(userAgent: string): boolean;                                       // the browser inside another app
export function forgets(nav: { userAgent: string; maxTouchPoints: number }): boolean;    // Safari's 7 days: every iPhone and iPad, and Safari on a Mac
// tests/help/app.ts
export function open(page: Page): Promise<void>;                                         // the list of CVs, in English
export function fresh(page: Page, template?: string): Promise<void>;                     // a new CV in the editor. Template Clear
export function load(page: Page, cv: Cv): Promise<void>;                                 // gives toFile(cv) to "Open a saved file": now it is open in the editor
export function press(page: Page, name: string): Promise<void>;                          // the button with exactly this name
export function field(page: Page, label: string): Locator;                               // exactly this label
export function kept(page: Page): Promise<Cv[]>;                                         // what the database holds, in the order of the list
```

New texts, for the person who checks the texts:

| Key | Arabic | English |
|---|---|---|
| `making` | جارٍ تجهيز الملف | Making your file |
| `failed` | لم يكتمل تجهيز الملف | The file was not made |
| `again` | إعادة المحاولة | Try again |
| `safari` | قد يحذف Safari السيرة إذا مرت 7 أيام دون فتح الموقع. من الأفضل حفظ الملف. | Safari can delete your CV if you do not open this website for 7 days. Keep the file. |
| `badFile` | هذا الملف ليس سيرة محفوظة | This file is not a saved CV |
| `notKept` | هذا المتصفح لن يحتفظ بالسيرة. من الأفضل حفظ ملف قبل الإغلاق. | This browser will not keep your CV. Save a file before you close it. |
| `openIn` | من الأفضل فتح الصفحة في Safari أو Chrome. هنا لا يمكن حفظ السيرة. | Open this page in Safari or Chrome. Your CV cannot be saved here. |
| `copyLink`, `copied` | نسخ الرابط، تم نسخ الرابط | Copy the link, Link copied |
| `needsNet` | هذا الخط يحتاج إلى الإنترنت أول مرة | This font needs the internet the first time |
| `crash` | لم تُفتح هذه الشاشة. السيرة ما زالت محفوظة. | This screen did not open. Your CV is still saved. |
| `moved` | {name}: {n} من {all} | {name}: {n} of {all} |
| `licences` | الخطوط والتراخيص | Fonts and licences |

- [ ] **Step 1: Write the failing tests**

```ts
// unit. The user agents are real ones, written out in the test
test('browsers inside apps', () => expect([FACEBOOK, INSTAGRAM, TIKTOK, CHROME_ANDROID, SAFARI_IPHONE].map(inApp)).toEqual([true, true, true, false, false]));
test('who forgets', () => expect([[SAFARI_IPHONE, 5], [SAFARI_MAC, 5], [SAFARI_MAC, 0], [CHROME_MAC, 0], [CHROME_ANDROID, 5]].map(([userAgent, maxTouchPoints]) => forgets({ userAgent, maxTouchPoints }))).toEqual([true, true, true, false, false]));    // an iPad says that it is a Mac
```

| Browser test | Steps | Result |
|---|---|---|
| 2 taps | "New CV", "Clear" | The title "Work experience" is seen |
| a device in Arabic | `locale: 'ar-EG'`. Then the switch "English", and a reload | First `dir="rtl" lang="ar"` and "سيرة جديدة". After the reload `dir="ltr" lang="en"` |
| copy, delete, Undo | `load` E2, then E1. "Copy: Mariam Hassan". "Delete: Karim Salem". Wait 8 seconds. "Undo" | The list: Mariam Hassan, Mariam Hassan, Karim Salem. Then the first two, and `kept` has 2. Then the same 3 in the same order |
| a wrong file | "Open a saved file" with the text `hello` | "This file is not a saved CV", and `kept` is `[]` |
| Back and reload | `fresh`, reload, Back | The editor again. Then the list, with "No name yet" |
| inside Facebook | The Facebook user agent, then Chrome's own | The text `openIn` and "Copy the link". With Chrome's own: neither |
| a broken CV | Beside E1, a record whose `cv` has only `id` and `me`. Open it. Then "Your CVs" | The text `crash`. Then the list with both |

- [ ] **Step 2: Run them.** `npm run e2e -- tests/e2e/home.spec.ts`. Expected: FAIL, no button "New CV".
- [ ] **Step 3: Write the screens** from `Home`, `Pick`, `Lang` and `style.css` in `M`, with these additions:
  - The letters of the screens come from the `.woff2` files of the same font packages.
  - The first visit is in Arabic when `navigator.language` starts with `ar`, else in English. The language is kept in `localStorage`. After a change of screen the focus goes to its title.
  - An example opens in Design, every other CV in Content. After a template is chosen, Back leads to the list. An opened file goes straight to the editor.
  - The field for a saved file has no `accept`, because some Android phones then hide `.json` files. Files over 5 MB are refused.
  - `inApp` starts with Facebook, Messenger, Instagram, Line, Snapchat and TikTok, and holds those that failed in Task 7.
  - When `kept` is false, `notKept` stands under the bar on every screen. A screen that breaks shows `crash` and a button to the list. At the end of the list is the link `licences` to `/licences.txt`.
- [ ] **Step 4: Run them** in `chrome`, `safari`, `android` and `iphone`. Expected: PASS.
- [ ] **Step 5: Commit.** `the list of CVs and the templates`

### Task 11: The editor and the cards

**Files:**
- Create: `src/screens/{Editor,Content}.tsx`
- Modify: `src/screens/parts.tsx`
- Test: `tests/e2e/content.spec.ts`

**Interfaces:**
- Consumes: `App`, `usePlace`, `Pages`, `missing`, `tidy`.
- Produces: `Editor()`, with the tabs Content, Design and (narrow only) Preview; `View(p: { open?: Part; pick?: (part: Part) => void; zoom?: true })`, the page beside the form. In `parts.tsx`: `Dialog`, `Notice`, and `Grip(p: { name: string; at: number; of: number; move(from: number, to: number): void })`.

- [ ] **Step 1: Write the failing tests**

| Browser test | Steps | Result |
|---|---|---|
| what can be added | `fresh`, "Add a section" | 10 buttons in this order: Certificates and licences, Projects, Courses, Publications, Volunteering, Awards, Memberships, References, Interests, Another section |
| add and rename | `fresh`, "Add a section", "Projects", "Done". "Options: Work experience", "Rename", type Clinical experience, Enter | Kinds in `kept`: about, work, education, skills, languages, projects. The title is "Clinical experience" |
| move with a key | `fresh`, the up key on "Move: Skills" | about, work, skills, education, languages |
| drag | `fresh`, "Move: Languages" is dragged above Skills with the mouse. In `android` with a finger: `Input.dispatchTouchEvent` of the Chrome tools | about, work, education, languages, skills. The list did not scroll |
| hide, delete, Undo | `fresh`. "Options: Education", "Hide". "Options: Languages", "Delete". Then "Undo" beside "Deleted" | `hidden` is true. Languages is gone. Then it is back in its place |
| side column | `load` E2, "Options: Publications", "To the side column". Then the menu of Projects in E1 | `side` is true. In E1 there is no such button |
| one language | `load` `onlyIn(E1, 0)` without Languages, "العربية" | The text of the whole screen, without the switch, has no "English" and no "إنجليزي" |
| what is missing | `load` HALF. "Continue in English", Job title: Engineer, "Done" | "4 parts not in English yet". Personal details opens. Then "3 parts not in English yet" |
| a changed text | `load` E1. In the first job, Job title: Site Manager, "Done", "العربية". Open the marked card, "نعم، صحيح", "تم" | The card says "النص الإنجليزي تغيّر". Its form asks "تغيّر النص الإنجليزي. هل النص العربي ما زال صحيحاً؟". At the end there is no mark |
| a tap on the page | `load` E1, tap the name on the page. On a phone in "Preview", and then "Preview" under the form | Full name holds Mariam Hassan. This part of the page has the background `rgb(159, 210, 255)` |
| Back | `load` E1, open Technical Office Engineer, Back | The same card has the focus |
| the page was thrown away | `fresh`, "Personal details", type Sara Adel in Full name, reload | The same form, with Sara Adel. Review Focus 4 |
| Preview | `android` and `iphone`. `load` `longCv(24)`, "Preview", "Zoom in", "Zoom out" | "Page 1 of N", where N is the number of pages. The page is at least 1.5 times as wide, then as before |

- [ ] **Step 2: Run them.** `npm run e2e -- tests/e2e/content.spec.ts`. Expected: FAIL, no button "Add a section".
- [ ] **Step 3: Write the two files** from `App`, `Content`, `View`, `Grip` and `Dialog` in `M`. The page takes the CV through `useDeferredValue`, so that typing never waits for it. After every change of place: `app.amend((cv) => tidy(cv, place.open))`. When an example becomes a copy, `swap` puts the new id into the place. `touch-action: none` on `Grip`. The viewport is `width=device-width, initial-scale=1, interactive-widget=resizes-content`.
- [ ] **Step 4: Run them** in all 4 projects. Expected: PASS.
- [ ] **Step 5: Commit.** `the editor with its cards`

### Task 12: The forms

**Files:**
- Create: `src/screens/{Form,RichField}.tsx`, `src/screens/photo.ts`
- Test: `tests/e2e/forms.spec.ts`

**Interfaces:**
- Consumes: `mark`, `setListWord`, `confirm`, `digits`, `pasted`.
- Produces: `Form(p: { part: Part })`; `RichField(p: { label: string; value: Rich; bullets: boolean; italic: boolean; onChange(value: Rich): void })`; `photoFrom(file: Blob): Promise<string>` (a square of at most 480 pixels, cut at a third from the top, JPEG 0.85. It throws when the browser cannot read the file).

- [ ] **Step 1: Write the failing tests**

```ts
const first = async (page: Page) => (await kept(page))[0].sections[0].items[0], one = (kind: Kind): Cv => ({ ...named('', 'Sara Adel'), sections: [newSection(kind)] });
for (const k of lists.kinds.filter((k) => !k.form)) test(`every field of ${k.key} reaches the CV`, async ({ page }) => {
  await load(page, one(k.key)); await press(page, k.add![1]); const from = k.dates === 2 ? 'From' : 'Date';
  const typed = { [k.first![1]]: 'One', [k.second![1]]: 'Two', ...(k.city && { City: 'Cairo' }), ...(k.contact && { Phone: '0100', Email: 'a@b.co' }), ...(k.link && { Link: 'b.co/a' }) }; for (const [label, value] of Object.entries(typed)) await field(page, label).fill(value);
  if (k.dates) { await field(page, from + ' Month').selectOption('03'); await field(page, from + ' Year').selectOption('2020'); } if (k.dates === 2) await field(page, 'To Year').selectOption('2021');
  if (k.details) { await field(page, 'Details').click(); await page.keyboard.type('Three'); }
  await expect.poll(() => first(page)).toMatchObject({ title: ['', 'One'], second: ['', 'Two'], city: ['', k.city ? 'Cairo' : ''], phone: k.contact ? '0100' : '', email: k.contact ? 'a@b.co' : '', link: k.link ? 'b.co/a' : '',
    from: k.dates ? '2020-03' : '', to: k.dates === 2 ? '2021' : '', text: [[], !k.details ? [] : k.details === 'bullets' ? bullets('Three') : [{ spans: [{ text: 'Three' }] }]] });
});
test('every personal detail reaches the CV', async ({ page }) => {
  await fresh(page); await press(page, 'Personal details'); for (const [label, v] of [['Full name', 'Sara Adel'], ['Job title', 'Nurse'], ['Email', 'a@b.co'], ['Phone', '0100'], ['City', 'Cairo']]) await field(page, label).fill(v);
  for (const d of lists.details) { await press(page, d.name[1]); await field(page, d.name[1]).fill(d.date ? '1998-04-12' : 'x'); }
  await expect.poll(async () => (await kept(page))[0].me).toMatchObject({ name: ['', 'Sara Adel'], job: ['', 'Nurse'], email: 'a@b.co', phone: '0100', city: ['', 'Cairo'], details: lists.details.map((d) => ({ kind: d.key, fact: d.words ? '' : d.date ? '1998-04-12' : 'x', words: ['', d.words ? 'x' : ''] })) });
});
```

| Browser test | Steps | Result |
|---|---|---|
| Arabic digits | Phone: type ٠١٠٠ ٥٥٥ ٠١٣٤. Then the Home key, and type ٢ and ٣ | `0100 555 0134`. Then `230100 555 0134`: the cursor stays in its place. Review Focus 1 |
| text from Word | A new job. Paste in Details the HTML `<p style="color:red">•\tOne</p><p>•\tTwo</p>` with the plain text `•\tOne\r\n•\tTwo` | `text[1]` is `bullets('One', 'Two')`. Review Focus 2 |
| bold | A new job. Type `a` in Details, select it, "Bold" | `bullets([{ text: 'a', bold: true }])`. Buttons: Bold, Italic, Bullets. In Arabic: غامق, نقاط |
| a line of code | A new job. Type `<img src=x onerror=alert(1)>` in Details, reload | `text[1]` is `bullets` of the same letters. The page has no `img` |
| a photo on its side | A JPEG of 80 × 40, left half red, right half blue, with EXIF orientation 6 | The photo in the CV is 40 × 40, red at the top and blue at the bottom. Review Focus 5 |
| not a photo | After that, a file `a.jpg` with the text `hello` | "This photo cannot be opened. Choose a JPG or PNG." The first photo stays |
| dates | A new job. "From Month" March. Then "From Year" 2020. Then "Still here" | `from` is `''`, then `2020-03`. The years go from 6 years after this one down to 1950. "To Year" is off |
| skills | "Add a skill", type Revit, Enter, type Excel. "Show levels", "Level: Skill 1": Expert | Revit with level 0, and Excel with level -1. `levels` is true |
| Enter | Enter in Full name | Job title has the focus |
| an empty entry | `load` `one('work')`, "Add a job", "Done" | `items` is `[]`, and "Undo" is off |
| Undo in an open form | Type Sara in Full name and Nurse in Job title. "Undo", "Undo" | Job title is empty and Full name is Sara. Then both are empty |

- [ ] **Step 2: Run them.** `npm run e2e -- tests/e2e/forms.spec.ts`. Expected: FAIL, no field "Full name".
- [ ] **Step 3: Write the files** from `Form`, `MeForm`, `TextForm`, `ListForm`, `EntryForm`, `When`, `Field` and `Rich` in `M`. Fields are `type="text"` with `inputmode` and `autocomplete` (`name`, `email`, `tel`), because an `email` field cannot keep the cursor. `RichField` is a `contenteditable` box. It reads its own elements into `Rich`, and `turn` gives it a new key. Paste: one `insertText` for each line of `pasted(text)`, with `insertParagraph` between them. `start` for `mark` is the part as it was when the form opened in this language, also after Undo. Every form shows the question of a mark, the lists too. A month without a year stays in the form only.
- [ ] **Step 4: Run them** in all 4 projects. Expected: PASS.
- [ ] **Step 5: Commit.** `the forms`

### Task 13: Design

**Files:**
- Create: `src/screens/Design.tsx`, `tools/font-names.ts`
- Test: `tests/e2e/design.spec.ts`

**Interfaces:**
- Consumes: `lists`, `valuesOf`, `setTemplate`, `Small`, `loadFonts`.
- Produces: `Design()`; `src/lists/font-names.json`, a `Record<string, { width: number; height: number; path: string }>`, drawn in Node with fontkit from the names in the list. `predev`, `prebuild` and `prebuild:test` make it, and it is committed. On the screen a button has the font's name as its label, and the drawing is hidden from screen readers.

- [ ] **Step 1: Write the failing tests**

| Browser test | Steps | Result |
|---|---|---|
| every choice changes the page | `chrome`. `load` E1. Press every choice of `lists.layout` and `lists.titles`, one after the other. The rows with `columns: 2` with two columns, all others with one | `valuesOf(kept)` has the value. The picture of the first page is another one than before, unless the choice was already on |
| limits | `load` E1, "Text size: More" 5 times, "Text size: Less" once | "13" and "Text size: More" is off. Then `text` is 12.5 |
| a new template | `load` E1. "Lora", "Text size: More", "Teal". Then "Top band", "Undo", "Back to the template" | `head: 'band'`, with `fontEn: 'lora'`, `text: 11`, `colour: '#0B6E75'`. After Undo the CV is `toEqual` to the one before. At the end `changes` is `{}`, and the button is gone |
| fonts load after a tap | `load` E1, open the list of fonts. Then "Lora", which no template uses | No request for a file of Lora or Merriweather. Then lora-latin-400-normal and lora-latin-700-normal, and no other one of the two |
| a font without internet | After that, offline, "Merriweather" | "This font needs the internet the first time". `fontEn` stays `lora` |
| titles in the margin | `load` E1, "Two" | "In the margin" is there with one column, and not with two |

- [ ] **Step 2: Run them.** `npm run e2e -- tests/e2e/design.spec.ts`. Expected: FAIL, no group "Columns".
- [ ] **Step 3: Write the files** from `Design`, `Seg` and `Step` in `M`. An empty CV shows example 1 in the small pictures. A font is chosen only after its files are there.
- [ ] **Step 4: Run them** in all 4 projects. Expected: PASS.
- [ ] **Step 5: Commit.** `the design choices`

### Task 14: Download

**Files:**
- Create: `src/screens/Download.tsx`
- Test: `tests/e2e/download.spec.ts`

**Interfaces:**
- Consumes: `makePdf` (with `import()`), `toFile`, `fileName`, `written`, `missing`, `forgets`.

- [ ] **Step 1: Write the failing tests**

`sara` is `withJob({ title: ['', 'Nurse'], from: '2020-03', now: true })`.

| Browser test | Steps | Result |
|---|---|---|
| one language | `load` sara, "Download", "Download PDF" | Nothing to tick. One file, `Sara-Adel-CV-English.pdf`. Its first `words` are Sara, Adel |
| two languages | `load` HALF, "Download", "Download PDF". Then without the tick at "The Arabic CV" | "4 parts not written". Two files: `Mariam-Hassan-CV-Arabic.pdf` and `Mariam-Hassan-CV-English.pdf`. Then only the second |
| Arabic first, English first | Make the same small CV two times: name, phone and one job with dates, first in Arabic and then the words in English, and the other way round | `noIds` of both CVs are equal, so both PDFs have the same dates and contacts |
| while it is made | The file of the PDF part is held back. "Download PDF" | The button says "Making your file" and is off |
| when it fails | The same file breaks off. Then the way is free, "Try again" | "The file was not made". Then one PDF |
| phone to computer | `chrome` only. E1 with template `colour` and text 11 in an iPhone 14 (webkit): the English PDF, and "Save a file to edit later". Open that file in Desktop Chrome, and download | Both PDFs have the same `words` on the same pages |
| Safari forgets | `load` sara, "Download" | The text `safari` in `safari` and `iphone`, not in the other two |
| a browser that does not keep CVs | `indexedDB.open` throws. The list, then `load` sara, then "Download" | The text `notKept` on all three |

- [ ] **Step 2: Run them.** `npm run e2e -- tests/e2e/download.spec.ts`. Expected: FAIL, nothing opens after "Download".
- [ ] **Step 3: Write it** from `Down` in `M`. The window stays open after the PDF. If Task 7 says that a phone takes only one file for one tap, that phone gets one button for each language, and the test for two files says so. When a font is missing without internet, the text is `needsNet`, with "Try again".
- [ ] **Step 4: Run them.** Expected: PASS. Then show the owner the website on this computer.
- [ ] **Step 5: Commit.** `download`

---

## Stage 3: good enough for friends

### Task 15: Without internet, and nothing from others

**Files:**
- Create: `tools/licences.ts`, a small Vite plugin: it writes `licences.txt` with the licence of every package and font that is really in the website
- Modify: `vite.config.ts`, `src/main.tsx`, `src/page/fonts.ts`
- Test: `tests/e2e/offline.spec.ts` (only `chrome`, with `serviceWorkers: 'allow'`), `tests/e2e/nothing.spec.ts`, `tests/unit/build.test.ts`

- [ ] **Step 1: Write the failing tests**

| Test | Steps | Result |
|---|---|---|
| works without internet | Open the list. Wait for its small pictures and for `navigator.serviceWorker.ready`. Offline, reload. `fresh`, Full name: Sara Adel, "Download PDF" | One PDF with the words Sara, Adel |
| a new version | The test serves a copy of `dist-test`. Then it puts a new one in its place: `data-version="2"` on `<html>`, and another hash for `index.html` in `sw.js`. One page is reloaded and not touched. On another one a key was pressed before the new version arrived | The first gets `data-version="2"` by itself. The second keeps the old one, also after 10 seconds, and has the new one after its next visit |
| nothing from others | The whole way from "New CV" to the PDF | Every request goes to `http://localhost:4173/`, `data:` or `blob:` |
| the real build | Vite builds into an empty folder of the test | It has `index.html`, `_headers` and `licences.txt`, and no `lab.html`. No file has `window.lab`. `licences.txt` names all 24 font families, and react, react-dom, idb, pdfkit and fontkit |

- [ ] **Step 2: Run them.** `npm test && npm run e2e -- tests/e2e/offline.spec.ts tests/e2e/nothing.spec.ts`. Expected: FAIL, `licences.txt` is missing, and nothing opens offline.
- [ ] **Step 3: Do it.** `VitePWA({ registerType: 'prompt', injectRegister: false, manifest: false, workbox: { globPatterns: ['**/*.{html,js,css,woff2}'], navigateFallbackDenylist: [/\.txt$/] } })`, so the screens and the PDF part are kept at the first visit. `main.tsx` registers it, and takes a new version only when nobody has pressed or touched anything since the page opened. The `.woff` files of a CV are kept when they are used. When the page is idle, those of the open CV in the other language come too. No manifest, so no phone offers to install the website: such a copy would not see the CVs.
- [ ] **Step 4: Run them.** Expected: PASS.
- [ ] **Step 5: Commit.** `works without internet`

### Task 16: For everyone, on every size

**Files:**
- Create: `tests/help/faults.ts`: `faults(page: Page): Promise<string[]>`, one line for each of these: the page is wider than the window; a text is wider or higher than its button; a button, link or field is smaller than 44 × 44 pixels (a tick counts with its label)
- Modify: what the tests find
- Test: `tests/e2e/everyone.spec.ts`

The 9 screens: list, templates, Content, the forms of Personal details, of a job and of Skills, Design, Preview (or the page beside the form), Download.

- [ ] **Step 1: Write the failing tests**

| Browser test | Steps | Result |
|---|---|---|
| every size | `chrome`. The 9 screens with E1, in both languages, at 320 × 640, 360 × 740, 390 × 844, 844 × 390, 768 × 1024, 1024 × 768, 1280 × 800 and 1440 × 900 | `faults` is `[]` |
| double-size text | The same at 390 and 1280, with `html` at 200% | `faults` is `[]` |
| axe | `chrome`. The 9 screens in both languages at 390 and 1280. The page in all 10 templates with all 10 colours | No violation with the tags `wcag2a`, `wcag2aa`, `wcag21aa` and `wcag22aa` |
| the keyboard alone | `chrome`. "New CV", "Clear", "Personal details", Full name, "Done", "Download", "Download PDF", with Tab, arrows, Enter, Space and letters | One PDF. After every key the part in use is inside the window, not under a bar, and has an outline of 2 pixels or more |
| a moved card is read out | `fresh`, the up key on "Move: Skills" | The place with `aria-live` says "Skills: 3 of 5" |
| one language on every screen | A CV with the name مريم حسن and one job, only in Arabic, on the 9 screens in Arabic. Then Sara Adel, only in English | No Latin letters but PDF, JPG, PNG, Safari, Chrome and the switch. Then no Arabic letters but the switch |
| the phone's keyboard is open | Window 390 × 420. Each field of Personal details and of a job gets the focus | The field and its label are between the two bars |
| less movement | `reducedMotion: 'reduce'`. Open every part of E1 | Nothing scrolls with `behavior: 'smooth'` |

- [ ] **Step 2: Run them, and repair what they find.** Expected at the end: PASS.
- [ ] **Step 3: Use a screen reader once by hand,** for the way New CV, one job, Download: Narrator on this computer, and TalkBack or VoiceOver on the owner's phone. Write down and repair what was wrong.
- [ ] **Step 4: Commit.** `for everyone`

### Task 17: Fast on a normal phone

**Files:**
- Test: `tests/e2e/speed.spec.ts`. Project `android`, alone, and slowed down through the Chrome tools: 150 ms, 1.6 Mbit/s, a processor 4 times slower

- [ ] **Step 1: Write the tests**

| Browser test | Steps | Result |
|---|---|---|
| first screen | A first visit | Largest part painted within 2500 ms. Layout shift 0.1 or less |
| typing | `longCv(24)`, 30 letters in Full name | Every key is answered within 200 ms |
| the PDF | E1, E2 and `longCv(24)`, one language, also the first time | From the tap to the file within 5000 ms |
| the list | 30 CVs with photos, a tap on one | Answered within 200 ms |

- [ ] **Step 2: Run them.** `npm run e2e -- tests/e2e/speed.spec.ts --workers=1`. Expected: PASS. If typing or the PDF is too slow: a page draws only the sections in its window, and an empty box for the rest. If the first screen is: load the letters of its title first. Measure after each change.
- [ ] **Step 3: Commit.** `fast enough`

### Task 18: The whole check, and the link

**Files:**
- Create: `README.md` (run, test, put online; how to add a template, a font, a section), `docs/ui-ux/05-check.md`
- Modify: `docs/ui-ux/03-test-with-people.md` (the real website in place of the model)

- [ ] **Step 1: Run everything on the real build.** `npm run build && npm test && npm run e2e`. Expected: all PASS.
- [ ] **Step 2: Fill in `05-check.md`,** each line with its test and its result:

| The design says | Proved by |
|---|---|
| 1. One language: a PDF, and no word about the other | Tasks 11, 14, 16 |
| 2. Same dates and contacts, whichever language was first | Task 14 |
| 3. Every template with every font, in both languages, in the right order | Task 6 |
| 4. Page breaks like the preview, with 24 jobs too | Tasks 4, 6 |
| 5. A change of template and Undo give the same CV | Task 13 |
| 6. After closing the browser all CVs are there | Task 9 |
| 7. A file from a phone gives the same PDF on a computer | Task 14, and once by hand with two real devices |
| 8. All widths, and a phone held sideways | Task 16 |
| 9. No screen holds both languages | Task 16 |
| 10. One line in the list is a new template | Task 4 |
| Features 1 to 9 of the product | 1: task 10. 2: tasks 11, 12. 3: tasks 8, 11. 4: tasks 4, 6. 5: task 13. 6: tasks 6, 14. 7: tasks 9, 10, 14. 8: task 16. 9: tasks 2, 16 |

- [ ] **Step 3: The owner chooses the name.** It goes into `app` in `src/texts.ts` and into the title of the page. **Then the owner puts it online:** uploads the folder `dist` in their Cloudflare account, as in Task 7. Then Claude checks the real address: the rules of `_headers`, no internet, a PDF.
- [ ] **Step 4: Try it by hand** on an Android phone, an iPhone, Samsung Internet and Firefox. Firefox does not start in the test program on this computer, so nobody has tested it before.
- [ ] **Step 5: Commit.** `the test version`. Now 10 to 20 friends can get the link.
