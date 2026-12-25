import type { Rich } from './types.ts';

/* the words only */
export const asText = (rich: Rich): string => rich.map((b) => b.spans.map((s) => s.text).join('')).join(' ').trim();

const SIGN = /^(?:[•·▪◦*\-–](?:\s+|$)|o\t\s*)/;

/* text from Word, WhatsApp or a website becomes clean lines and bullets */
export function pasted(text: string): { bullet: boolean; text: string }[] {
  return text.split(/[\r\n\u2028\u2029]+/).map((x) => x.trim()).map((x) => ({ bullet: SIGN.test(x), text: x.replace(SIGN, '') })).filter((x) => x.text);
}
