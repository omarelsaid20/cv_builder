/* Reads the CV page as the browser drew it: which letters, boxes, lines and pictures stand where. So the PDF needs no layout of its own. */
import { PARTS, type FontNeed } from '../page/fonts.ts';
import { has, type FontFile } from './files.ts';

/* Places are pixels from the corner of the page. A colour is #rrggbb, or #rrggbbaa when one can see through it. */
export type Mark =
  | { kind: 'text'; text: string; x: number; y: number; width: number; size: number; rtl: boolean; space: boolean; colour: string; font: FontNeed | null; css: string }      // y: the line that the letters stand on. font: null when no file has these letters. css: the font as a canvas wants it
  | { kind: 'box'; x: number; y: number; width: number; height: number; round: number; fill?: string; border?: { width: number; colour: string } }
  | { kind: 'photo'; x: number; y: number; width: number; height: number; round: number; src: string }
  | { kind: 'lines'; x: number; y: number; scale: number; paths: string[]; width: number; colour: string }
  | { kind: 'link'; x: number; y: number; width: number; height: number; to: string };
type TextMark = Extract<Mark, { kind: 'text' }>;

type Box = { left: number; top: number; right: number; bottom: number };
const meet = (a: Box, b: Box) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
const cut = (a: Box, b: Box): Box => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });

/* Browsers write a colour as rgb(1, 2, 3), rgba(1, 2, 3, 0.5) or color(srgb 0.1 0.2 0.3 / 0.5). */
function colourOf(css: string, seen: number): { text: string; clear: boolean } {
  const all = (css.replace(/^color\(srgb/, '').match(/[\d.]+(e-?\d+)?/g) ?? []).map(Number), by = css.startsWith('color(') ? 255 : 1, alpha = (all[3] ?? 1) * seen;
  const hex = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
  return { text: `#${all.slice(0, 3).map((n) => hex(n * by)).join('')}${alpha < 1 ? hex(alpha * 255) : ''}`, clear: alpha === 0 };
}

/* from the top of a line's letters down to the line that they stand on */
const bases = new Map<string, number>();
function baseOf(cs: CSSStyleDeclaration): number {
  const key = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  let base = bases.get(key);
  if (base === undefined) {
    const line = document.createElement('div'), letter = document.createTextNode('x'), foot = document.createElement('span'), range = document.createRange();
    line.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;line-height:normal;font-synthesis:none;text-size-adjust:100%;-webkit-text-size-adjust:100%';
    line.style.font = key;
    foot.style.cssText = 'display:inline-block;width:0;height:0';
    line.append(letter, foot); document.body.append(line); range.selectNodeContents(letter);
    base = foot.getBoundingClientRect().bottom - range.getBoundingClientRect().top;
    line.remove(); bases.set(key, base);
  }
  return base;
}

/* One letter with its marks. An emoji of several parts is one letter too. */
const LETTER = /\p{RI}{2}|[\s\S](?:[\p{M}\p{Cf}\u{1F3FB}-\u{1F3FF}]|(?<=\u200D)\p{Extended_Pictographic})*/gu;
const ARABIC = /[\u0600-\u06ff\u0750-\u077f\u0870-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/, WORD = /[\p{L}\p{N}]/u;
const NEAR = 1.7;                            // Safari gives whole pixels for single letters

/* the direction of a letter by itself: 1 to the right, -1 to the left, 0 for signs. Digits always go to the right, also Arabic ones */
const wayOf = (letter: string) => (!WORD.test(letter) ? 0 : ARABIC.test(letter) && !/\p{N}/u.test(letter) ? -1 : 1);

type Piece = Box & { text: string; way: number; own: number; file: FontFile | null; mid: number; from: number; to: number; gap: boolean };      // way: 1 to the right, -1 to the left, 0 not known. own: the way of its letters by themselves. gap: a space stands before it

const middle = (b: Box) => ({ x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 });
/* where b stands, seen from a: 1 to the right, -1 to the left, 0 on another line */
const sideOf = (a: Box | undefined, b: Box | undefined) => (!a || !b || Math.abs(middle(a).y - middle(b).y) > Math.min(a.bottom - a.top, b.bottom - b.top) / 2 ? 0 : middle(b).x >= middle(a).x ? 1 : -1);

/* the parts of one text that stand on one line, go in one direction and use one font file. before: the place of the text before it in the same paragraph */
function piecesOf(node: Text, own: number, pick: (letter: string) => FontFile | null, before: Box | undefined): Piece[] {
  const range = document.createRange(), out: Piece[] = [];
  let now: Piece | undefined, gap = false, space: { left: number; right: number } | undefined;      // space: one that may stay inside the piece
  for (const { 0: letter, index } of node.data.matchAll(LETTER)) {
    range.setStart(node, index); range.setEnd(node, index + letter.length);
    const all = [...range.getClientRects()], r = all.find((x) => x.width > 0) ?? all[0];
    if (/^\s/.test(letter)) {
      gap = true;
      /* It stays inside the piece when it touches it and comes from the same font. Then it is as wide as the one in the PDF. */
      space = now && r?.width && Math.abs(r.top - now.top) < 2 && Math.min(Math.abs(r.left - now.right), Math.abs(r.right - now.left)) < NEAR && pick(' ')?.need.key === now.file?.need.key ? r : undefined;
      if (!space) now = undefined;
      continue;
    }
    if (!r) { now = undefined; continue; }
    const file = pick(letter), mid = (r.left + r.right) / 2, itself = wayOf(letter);
    if (now && file === now.file && Math.abs(r.top - now.top) < 2) {
      const left = Math.min(now.left, space?.left ?? now.left), right = Math.max(now.right, space?.right ?? now.right), way = mid >= now.mid && Math.abs(r.left - right) < NEAR ? 1 : mid <= now.mid && Math.abs(r.right - left) < NEAR ? -1 : 0;
      if (way && now.way !== -way && now.own !== -way && itself !== -way) {
        now.text += (gap ? ' ' : '') + letter;
        Object.assign(now, { left: Math.min(left, r.left), right: Math.max(right, r.right), way, mid, own: now.own || itself, to: index + letter.length });
        gap = false; space = undefined;
        continue;
      }
    }
    now = { text: letter, left: r.left, right: r.right, top: r.top, bottom: r.bottom, way: 0, own: itself, file, mid, from: index, to: index + letter.length, gap };
    out.push(now); gap = false; space = undefined;
  }
  /* the exact place of the whole piece */
  for (const p of out) {
    range.setStart(node, p.from); range.setEnd(node, p.to);
    const all = [...range.getClientRects()].filter((r) => r.width > 0 && Math.abs(r.top - p.top) < 2);
    if (all.length) { p.left = Math.min(...all.map((r) => r.left)); p.right = Math.max(...all.map((r) => r.right)); }
  }
  /* A single letter goes its own way. A sign goes to the side where it stands, seen from the text before it, and to the side where the next text stands.
     When these two differ, it stands at the edge of words that go against the line, and it belongs to them. */
  for (const p of out) p.way ||= p.own;
  out.forEach((p, i) => { if (!p.way) { const from = sideOf(out[i - 1] ?? before, p), to = sideOf(p, out[i + 1]); p.way = from && to && from !== to ? -own : from || to || own; } });
  /* Programs turn an Arabic text around, but not one of signs only. So those are written one by one. */
  return out.flatMap((p) => {
    if (p.way > 0 || p.own || p.text.length === 1) return [p];
    let space = p.gap;
    return [...node.data.slice(p.from, p.to).matchAll(LETTER)].flatMap(({ 0: letter, index }) => {
      if (/^\s/.test(letter)) { space = true; return []; }
      range.setStart(node, p.from + index); range.setEnd(node, p.from + index + letter.length);
      const { left, right } = range.getBoundingClientRect(), one = { ...p, text: letter, left, right, gap: space };
      space = false;
      return [one];
    });
  });
}

/* the paragraph of a text */
function partOf(node: Text): Element {
  let part = node.parentElement!;
  while (getComputedStyle(part).display === 'inline' && part.parentElement) part = part.parentElement;
  return part;
}

const PATHS = 24;                            // icons are drawn in a field of 24 x 24

/* files: the font files of this page */
export function readPage(sheet: HTMLElement, files: FontFile[]): Mark[] {
  const zero = sheet.getBoundingClientRect(), out: Mark[] = [], x = (n: number) => n - zero.left, y = (n: number) => n - zero.top;

  /* The first file with this letter: the fonts of font-family in order, and in each one the Arabic, the Latin and the further Latin file. */
  const picks = new Map<string, FontFile | null>();
  function pickOf(cs: CSSStyleDeclaration) {
    const keys = [...cs.fontFamily.matchAll(/cv-([\w-]+)/g)].map((m) => m[1]), weight = Number(cs.fontWeight) >= 600 ? 700 : 400, slanted = cs.fontStyle === 'italic', style = `${keys} ${weight} ${slanted}`;
    const sets = keys.map((key) => {
      const all = files.filter((f) => f.need.key === key && f.need.weight === weight), italic = slanted && all.some((f) => f.need.italic);
      return PARTS.flatMap((part) => all.filter((f) => f.need.part === part && f.need.italic === italic));
    });
    return (letter: string): FontFile | null => {
      const key = `${style} ${letter}`;
      let file = picks.get(key);
      if (file === undefined) {
        const codes = [...letter].filter((c, i) => !i || !/\p{Cf}/u.test(c)).map((c) => c.codePointAt(0)!);
        file = sets.flat().find((f) => codes.every((c) => has(f, c))) ?? null;
        picks.set(key, file);
      }
      return file;
    };
  }

  /* Texts. A real space follows a text when there was one, and also at the end of a line or a part. */
  let last: { mark: TextMark; box: Box; part: Element } | undefined, gap = false;
  function text(node: Text, clip: Box, seen: number) {
    const cs = getComputedStyle(node.parentElement!), size = parseFloat(cs.fontSize), css = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, colour = colourOf(cs.color, seen).text, part = partOf(node);
    for (const p of piecesOf(node, cs.direction === 'rtl' ? -1 : 1, pickOf(cs), last?.part === part ? last.box : undefined)) {
      const mid = middle(p);
      if (mid.x < clip.left || mid.x > clip.right || mid.y < clip.top || mid.y > clip.bottom) continue;      // on another page
      const touch = last && Math.abs(middle(last.box).y - mid.y) < 4 && Math.max(p.left - last.box.right, last.box.left - p.right) < 1;
      if (last && (gap || p.gap || !touch)) last.mark.space = true;
      gap = false;
      const mark: TextMark = { kind: 'text', text: p.text, x: x(p.left), y: y(p.top) + baseOf(cs), width: p.right - p.left, size, rtl: p.way < 0, space: false, colour, font: p.file?.need ?? null, css };
      out.push(mark); last = { mark, box: p, part };
    }
    if (/\s$/.test(node.data)) gap = true;
  }

  function box(el: Element, cs: CSSStyleDeclaration, clip: Box, seen: number) {
    const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).map((side) => ({ width: parseFloat(cs[`border${side}Width`]) || 0, colour: cs[`border${side}Color`] })), back = colourOf(cs.backgroundColor, seen);
    if (back.clear && !sides.some((s) => s.width)) return;
    for (const rect of el.getClientRects()) {
      if (!meet(rect, clip)) continue;
      const r = cut(rect, clip), width = r.right - r.left, height = r.bottom - r.top, corner = cs.borderTopLeftRadius, round = Math.min(corner.endsWith('%') ? (width * parseFloat(corner)) / 100 : parseFloat(corner) || 0, width / 2, height / 2);
      const add = (b: Box, more: { fill?: string; border?: { width: number; colour: string } }, corners = 0) => out.push({ kind: 'box', x: x(b.left), y: y(b.top), width: b.right - b.left, height: b.bottom - b.top, round: corners, ...more });
      if (!back.clear) add(r, { fill: back.text }, round);
      if (sides.every((s) => s.width)) { add(r, { border: { width: sides[0].width, colour: colourOf(sides[0].colour, seen).text } }, round); continue; }
      const strips = [{ ...r, bottom: r.top + sides[0].width }, { ...r, left: r.right - sides[1].width }, { ...r, top: r.bottom - sides[2].width }, { ...r, right: r.left + sides[3].width }];
      sides.forEach((s, i) => { if (s.width) add(strips[i], { fill: colourOf(s.colour, seen).text }); });
    }
  }

  function walk(node: Node, clip: Box, seen: number, skip?: Element | null) {
    if (node instanceof Text) { text(node, clip, seen); return; }
    if (!(node instanceof Element) || node === skip) return;
    const cs = getComputedStyle(node), r = node.getBoundingClientRect();
    if (cs.display === 'none') return;
    if (node instanceof SVGSVGElement) {
      if (meet(r, clip)) out.push({ kind: 'lines', x: x(r.left), y: y(r.top), scale: r.width / PATHS, paths: [...node.querySelectorAll('path')].map((p) => p.getAttribute('d')!), width: Number(node.getAttribute('stroke-width')), colour: colourOf(cs.color, seen).text });
      return;
    }
    if (node instanceof HTMLImageElement) {
      if (meet(r, clip)) out.push({ kind: 'photo', x: x(r.left), y: y(r.top), width: r.width, height: r.height, round: cs.borderTopLeftRadius.endsWith('%') ? r.width / 2 : parseFloat(cs.borderTopLeftRadius) || 0, src: node.src });
      return;
    }
    const inside = seen * Number(cs.opacity), to = node.getAttribute('data-to');
    box(node, cs, clip, inside);
    if (to) for (const l of node.getClientRects()) if (meet(l, clip)) out.push({ kind: 'link', x: x(l.left), y: y(l.top), width: l.width, height: l.height, to });
    const window = cs.overflowX === 'hidden' ? cut(r, clip) : clip;
    for (const child of node.childNodes) walk(child, window, inside, skip);
  }

  /* The order in which programs read the page: header, contacts, main column, side column. */
  const side = sheet.querySelector('.side'), contacts = side?.querySelector('[data-part="me"]')?.closest('section');
  for (const part of sheet.children) {
    if (part === side) continue;
    walk(part, zero, 1);
    if (part.matches('.hd') && side && contacts) walk(contacts, cut(side.getBoundingClientRect(), zero), 1);
  }
  if (side) walk(side, zero, 1, contacts);
  return out;
}
