/* The font files as fontkit reads them: which letters they have, and how they are drawn. */
import { create, type Font } from 'fontkit';
import { bytesOf, inPart, nameOf, type FontNeed } from '../page/fonts.ts';

export type FontFile = { need: FontNeed; font: Font };

const made = new Map<string, Promise<FontFile>>();

/* read once */
export function fileOf(need: FontNeed): Promise<FontFile> {
  const name = nameOf(need);
  let file = made.get(name);
  if (!file) {
    file = bytesOf(need).then((bytes) => ({ need, font: create(new Uint8Array(bytes)) as Font }));
    made.set(name, file);
    file.catch(() => made.delete(name));
  }
  return file;
}

/* does the browser take this letter from this file? */
export const has = ({ need, font }: FontFile, code: number): boolean => inPart[need.part](code) && font.hasGlyphForCodePoint(code);
