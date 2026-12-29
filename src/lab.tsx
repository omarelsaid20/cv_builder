/* The test page: any CV with any look. It is only in the test build, never in the real one. */
import { openDB } from 'idb';
import { useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { EXAMPLES } from './cv/examples.ts';
import type { Cv, Lang } from './cv/types.ts';
import './lab.css';
import { lists } from './lists/index.ts';
import { measure, place } from './page/breaks.ts';
import { loadFonts, needsOf } from './page/fonts.ts';
import { Pages, WIDE } from './page/Pages.tsx';
import { loadedPdf } from './pdf/load.ts';
import { createApp, type App } from './state/app.ts';
import { openStore } from './state/store.ts';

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

  /* the PDF as base64 */
  async pdf(cv: Cv, lang: Lang): Promise<string> {
    const bytes = new Uint8Array(await (await loadedPdf(cv, lang)).arrayBuffer());
    let text = '';
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  },

  /* what the screens use, with the real database, in English */
  app: async (): Promise<App> => createApp(await openStore(), 1),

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

/* What the owner uses on a phone. The tests open the page with ?plain, without this. */
let base: ReturnType<typeof openDB> | undefined;
const words = () => (base ??= openDB('cv-trial', 1, { upgrade: (db) => { db.createObjectStore('words'); } }));

function save(file: Blob, name: string) {
  const link = document.createElement('a'), to = URL.createObjectURL(file);
  link.href = to; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(to), 60_000);
}

function Trial(): ReactNode {
  const [which, setWhich] = useState(0), [lang, setLang] = useState<Lang>(0), [template, setTemplate] = useState('clear'), [font, setFont] = useState('');
  const [state, setState] = useState(''), [busy, setBusy] = useState(false), [word, setWord] = useState(''), [kept, setKept] = useState(''), [digits, setDigits] = useState(''), [wide, setWide] = useState(innerWidth);
  useEffect(() => {
    const read = () => setWide(document.documentElement.clientWidth);
    words().then((db) => db.get('words', 'word')).then((w) => setKept(w ?? ''), () => setKept('الحفظ لا يعمل هنا'));
    read(); addEventListener('resize', read);
    return () => removeEventListener('resize', read);
  }, []);

  const cvIn = (l: Lang): Cv => ({ ...EXAMPLES[which], look: { template, changes: font && l === lang ? { [l ? 'fontEn' : 'fontAr']: font } : {} } }), cv = cvIn(lang);
  async function make(langs: Lang[]) {
    setBusy(true); setState('جارٍ التجهيز');
    try {
      const start = performance.now(), files: [Blob, string][] = [];
      for (const l of langs) files.push([await loadedPdf(cvIn(l), l), `${cv.me.name[1].replace(/ /g, '-')}-CV-${l ? 'English' : 'Arabic'}.pdf`]);
      const time = ((performance.now() - start) / 1000).toFixed(1);
      for (const [file, name] of files) save(file, name);
      setState(`${files.length === 1 ? 'ملف واحد' : 'ملفان'} في ${time} ثانية، ${Math.round(files.reduce((sum, [file]) => sum + file.size, 0) / 1024)} كيلوبايت`);
    } catch (e) { setState(`لم يكتمل: ${(e as Error).name} ${(e as Error).message}`); }
    setBusy(false);
  }
  const keep = () => words().then((db) => db.put('words', word, 'word')).then(() => setKept(word), () => setKept('الحفظ لا يعمل هنا'));
  const arabic = /[\u0660-\u0669\u06f0-\u06f9]/.test(digits), usual = /[0-9]/.test(digits);

  return <main>
    <h1>صفحة التجربة</h1>
    <div className="box">
      <label>المثال<select value={which} onChange={(e) => setWhich(Number(e.target.value))}>{EXAMPLES.map((x, i) => <option key={x.id} value={i}>{x.me.name[0]}</option>)}</select></label>
      <label>لغة السيرة<select value={lang} onChange={(e) => { setLang(Number(e.target.value) as Lang); setFont(''); }}><option value={0}>العربية</option><option value={1}>الإنجليزية</option></select></label>
      <label>القالب<select value={template} onChange={(e) => setTemplate(e.target.value)}>{lists.templates.map((t) => <option key={t.key} value={t.key}>{t.name[0]}</option>)}</select></label>
      <label>الخط<select value={font} onChange={(e) => setFont(e.target.value)}><option value="">الخط الأصلي</option>{lists.fonts[lang].map((f) => <option key={f.key} value={f.key}>{f.name}</option>)}</select></label>
      <button type="button" disabled={busy} onClick={() => make([lang])}>تنزيل PDF</button>
      <button type="button" disabled={busy} onClick={() => make([0, 1])}>تنزيل الملفين معاً</button>
      <p role="status">{state}</p>
    </div>
    <Pages cv={cv} lang={lang} scale={(Math.min(wide, 820) - 24) / WIDE} />
    <div className="box" style={{ marginTop: 24 }}>
      <label>كلمة للتجربة<input value={word} onChange={(e) => setWord(e.target.value)} /></label>
      <button type="button" onClick={keep}>حفظ الكلمة</button>
      <p>الكلمة المحفوظة: {kept || 'لا توجد'}</p>
      <label>أرقام من لوحة المفاتيح<input value={digits} onChange={(e) => setDigits(e.target.value)} /></label>
      <p>{arabic ? `وصلت: عربية${usual ? ' ومعها 0 إلى 9' : ''}` : usual ? 'وصلت: 0 إلى 9' : ''}</p>
      <p className="device">{navigator.userAgent}</p>
    </div>
  </main>;
}

if (!location.search.includes('plain')) {
  document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl'; document.body.className = 'trial';
  root.render(<Trial />);
}
