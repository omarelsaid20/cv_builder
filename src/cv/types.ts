import type { DetailKey, Kind, Values } from '../lists/index.ts';

export type Lang = 0 | 1;                    // 0 Arabic, 1 English
export type Both<T = string> = [T, T];       // [Arabic, English]

export type Span = { text: string; bold?: true; italic?: true };
export type Block = { bullet?: true; spans: Span[] };
export type Rich = Block[];                  // [] is "nothing written"

export type Item = {
  id: string; title: Both; second: Both; city: Both; text: Both<Rich>;
  from: string; to: string; now: boolean;    // '2024', '2024-03' or '2024-03-15'
  link: string; phone: string; email: string;
  level: number;                             // -1: none
  hidden: boolean;
  check: Both<boolean>;                      // the other language changed
};
export type Section = { id: string; kind: Kind; name: Both; text: Both<Rich>; hidden: boolean; side: boolean; levels: boolean; items: Item[]; check: Both<boolean> };
export type Detail = { id: string; kind: DetailKey; fact: string; words: Both };
export type Me = { photo: string; name: Both; job: Both; email: string; phone: string; city: Both; details: Detail[]; check: Both<boolean> };      // photo: '' or a data:image/jpeg;base64, picture
export type Look = { template: string; changes: Partial<Values> };
export type Cv = { id: string; look: Look; me: Me; sections: Section[] };
export type Part = 'me' | `s:${string}` | `i:${string}:${string}`;      // what a form edits: s:section, i:section:entry
