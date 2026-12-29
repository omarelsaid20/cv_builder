/* Says in one sentence what is wrong with a line of a list. The tests run it, so a new line with a mistake is found at once. */
import type { Both } from '../cv/types.ts';
import type { Lists, Values } from './index.ts';

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function contrastWithWhite(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

function yellow(hex: string): boolean {
  const [r, g, b] = rgb(hex), max = Math.max(r, g, b), range = max - Math.min(r, g, b);
  if (range < 0.1) return false;             // a grey has no hue
  const hue = 60 * (max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4);
  return hue >= 40 && hue <= 70;
}

/* what is wrong with one value of a look. undefined: nothing */
export function wrongValue(lists: Lists, key: string, x: unknown): string | undefined {
  const row = lists.layout.find((r) => r.key === key), size = lists.sizes.find((s) => s.key === key), choices = key === 'titles' ? lists.titles : row?.choices;
  if (choices) return choices.some((c) => c.value === x) ? undefined : `no choice ${x} for ${key}`;
  if (size) return typeof x === 'number' && x >= size.from && x <= size.to ? undefined : `${key} ${x} is not from ${size.from} to ${size.to}`;
  if (key === 'colour') return lists.colours.some((c) => c.colour === x) ? undefined : `no colour ${x}`;
  if (/^(font|headFont)(Ar|En)$/.test(key)) return (x === '' && key.startsWith('head')) || lists.fonts[key.endsWith('En') ? 1 : 0].some((f) => f.key === x) ? undefined : `no font ${x}`;
  return `nobody knows ${key}`;
}

export function checkLists(lists: Lists): string[] {
  const out: string[] = [];
  const name = (at: string, [ar, en]: Both) => {
    if (!ar) out.push(`${at}: no Arabic name`);
    if (!en) out.push(`${at}: no English name`);
    if (/[A-Za-z]/.test(ar)) out.push(`${at}: the Arabic name has Latin letters`);
    if (/[\u0600-\u06ff]/.test(en)) out.push(`${at}: the English name has Arabic letters`);
  };
  const once = (list: string, keys: (string | number)[]) => keys.forEach((k, i) => { if (keys.indexOf(k) !== i) out.push(`${list} ${k}: twice`); });
  const values = (at: string, v: Partial<Values>) => { for (const [key, x] of Object.entries(v)) { const wrong = wrongValue(lists, key, x); if (wrong) out.push(`${at}: ${wrong}`); } };

  once('sections', lists.kinds.map((k) => k.key));
  for (const k of lists.kinds) {
    const at = `sections ${k.key}`;
    for (const x of [k.name, k.add, k.first, k.second, ...(k.levels ?? [])]) if (x) name(at, x);
    if (k.form !== 'text' && !(k.add && k.first && (k.form === 'list' || k.second))) out.push(`${at}: a name of a button or a field is missing`);
  }
  once('details', lists.details.map((d) => d.key));
  for (const d of lists.details) { name(`details ${d.key}`, d.name); if (d.words && (d.date || d.ltr)) out.push(`details ${d.key}: words cannot be a date or a fact`); }
  once('fonts', lists.fonts.flat().map((f) => f.key));
  for (const f of lists.fonts.flat()) if (!f.name || !f.family || !(f.scale > 0.7 && f.scale < 1.4)) out.push(`fonts ${f.key}: name, family or scale is wrong`);
  once('colours', lists.colours.map((c) => c.colour));
  for (const c of lists.colours) {
    const at = `colours ${c.colour}`; name(at, c.name);
    if (!/^#[0-9A-F]{6}$/.test(c.colour)) { out.push(`${at}: not a colour like #17375E`); continue; }
    const contrast = contrastWithWhite(c.colour);
    if (contrast < 4.5) out.push(`${at}: contrast ${contrast.toFixed(1)} is less than 4.5`);
    if (yellow(c.colour)) out.push(`${at}: yellow`);
  }
  values('base', lists.base);
  once('templates', lists.templates.map((t) => t.key));
  for (const t of lists.templates) { name(`templates ${t.key}`, t.name); values(`templates ${t.key}`, t.values); }
  once('titles', lists.titles.map((t) => t.value));
  for (const t of lists.titles) name(`titles ${t.value}`, t.name);
  for (const r of lists.layout) { name(`layout ${r.key}`, r.name); once(`layout ${r.key}`, r.choices.map((c) => c.value)); for (const c of r.choices) name(`layout ${r.key} ${c.value}`, c.name); }
  lists.months.forEach((m, i) => { if (m.length !== 12) out.push(`months ${i ? 'English' : 'Arabic'}: ${m.length}, not 12`); });
  return out;
}

export const packageOf = (family: string) => family.toLowerCase().replaceAll(' ', '-');

/* files: the names of all font files that are installed */
export function checkFiles(lists: Lists, files: Set<string>): string[] {
  const out: string[] = [];
  lists.fonts.forEach((fonts, lang) => { for (const f of fonts) for (const part of lang ? ['latin'] : ['arabic', 'latin']) for (const weight of [400, 700]) for (const style of lang ? ['normal', 'italic'] : ['normal']) {
    const file = `${packageOf(f.family)}-${part}-${weight}-${style}.woff`;
    if (!files.has(file)) out.push(`fonts ${f.key}: no file ${file}`);
  } });
  return out;
}
