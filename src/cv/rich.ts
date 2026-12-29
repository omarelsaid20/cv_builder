import type { Rich } from './types.ts';

/* the words only */
export const asText = (rich: Rich): string => rich.map((b) => b.spans.map((s) => s.text).join('')).join(' ').trim();

/* The signs of bullets at the start of a line, also behind marks of direction that nobody sees. SURE: nothing else than a bullet. U+F0xx: the bullets of Word, as they come out of a PDF */
const UNSEEN = '[\\s\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069\\ufeff]*';
const SURE = new RegExp(`^${UNSEEN}[•●○◦∙⁃‣▪▫■□◆◇❖➢➤►▶✓✔\\uf0a7\\uf0b7\\uf0d8\\uf076\\uf0fc]\\ufe0f?${UNSEEN}`), PERHAPS = new RegExp(`^${UNSEEN}(?:[·*\\-–](?:\\s+|$)|o\\t\\s*)`);

/* the letters of icon fonts, which no other font has */
export const withoutIcons = (text: string): string => text.replace(/[\ue000-\uf8ff]/g, '');

/* a line without the sign of its bullet. all: also a sign that can be something else, such as "-" */
export function unsigned(line: string, all: boolean): { bullet: boolean; text: string } {
  const sign = SURE.test(line) ? SURE : all && PERHAPS.test(line) ? PERHAPS : undefined;
  return { bullet: !!sign, text: withoutIcons(sign ? line.replace(sign, '') : line) };
}

/* text from Word, WhatsApp or a website becomes clean lines and bullets */
export function pasted(text: string): { bullet: boolean; text: string }[] {
  return text.split(/[\r\n\u2028\u2029]+/).map((x) => unsigned(x.trim(), true)).filter((x) => x.text.trim());
}
