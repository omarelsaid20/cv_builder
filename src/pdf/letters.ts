/* Writes the letters of one font file into a PDF. Every code in the PDF is exactly one letter, and as wide as this letter on the page.
   So a program that turns Arabic lines around letter by letter gets the right word, also for لا and for fonts that draw the dots apart from the letters. */
import type { Font } from 'fontkit';

type Ref = { data: object; end(content?: string | Uint8Array): void };
type Code = { drawing: number; letter: string; width: number };      // drawing: its number in the small font of this PDF. width: in thousandths of the size

const SPACE = 280;                            // the width of a space at the end of a text
const MIRROR: Record<string, string> = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«', '‹': '›', '›': '‹', '≤': '≥', '≥': '≤' };
const turned = (letter: string) => MIRROR[letter] ?? letter;

const hex = (n: number) => n.toString(16).padStart(4, '0');
const hexOf = (text: string) => Array.from({ length: text.length }, (_, i) => hex(text.charCodeAt(i))).join('');
const number = (n: number) => String(Number(n.toFixed(3)));

export type LetterWriter = ReturnType<typeof letterWriter>;

let made = 0;                                 // fonts in one PDF need different names

export function letterWriter(doc: PDFKit.PDFDocument, font: Font) {
  const small = font.createSubset(), all: Code[] = [{ drawing: 0, letter: '', width: 0 }], codes = new Map<string, number>(), whole = 1000 / font.unitsPerEm, blank = font.glyphForCodePoint(32).id;
  const id = `L${++made}`, add = (data: object) => doc.ref(data) as unknown as Ref, ref = add({}), page = () => doc.page as unknown as { fonts: Record<string, unknown> };

  const code = (drawing: number, letter: string, width: number): string => {
    const key = `${drawing} ${letter} ${width.toFixed(2)}`;
    let n = codes.get(key);
    if (n === undefined) { n = all.push({ drawing: small.includeGlyph(drawing), letter, width }) - 1; codes.set(key, n); }
    return hex(n);
  };
  const put = (text: string, x: number, y: number, size: number) => {
    page().fonts[id] = ref;
    doc.addContent(`BT 1 0 0 -1 ${number(x)} ${number(y)} Tm /${id} ${number(size)} Tf <${text}> Tj ET`);
  };

  return {
    /* y: the line that the letters stand on. width: of the text on the page. space: a real space follows. The colour is the fill colour of the document */
    draw(text: string, x: number, y: number, size: number, width: number, rtl: boolean, space: boolean): void {
      const lay = (script: string | undefined) => font.layout(rtl ? [...text].map(turned).join('') : text, [], script, null, rtl ? 'rtl' : 'ltr'), scale = size / font.unitsPerEm;
      let run = lay(rtl ? 'arab' : undefined);
      /* Some fonts have other digits and signs for Arabic lines, and Chrome uses them, but not Safari. The width shows which ones are on the page */
      if (!/\p{L}/u.test(text)) { const other = lay(rtl ? 'latn' : 'arab'), far = (r: typeof run) => Math.abs(r.advanceWidth * scale - width); if (far(other) < far(run) - 0.05) run = other; }
      const units: { drawing: number; letter: string; width: number }[] = [], shapes: [string, number, number][] = [];
      let pen = x, start = x;
      run.glyphs.forEach((glyph, i) => {      // from left to right, also in Arabic
        const { xAdvance, xOffset, yOffset } = run.positions[i], letters = glyph.codePoints.map((c) => String.fromCodePoint(c)), here = letters.length > 0 && !xOffset && !yOffset;
        if (rtl) letters.reverse();
        /* a dot or a mark that the font moves, or a drawing without a letter, is drawn as a shape */
        if (!here && glyph.path.commands.length) shapes.push([glyph.path.toSVG(), pen + xOffset * scale, y - yOffset * scale]);
        /* لا is one drawing for two letters: the first code draws it, and they share its room */
        if (letters.length) letters.forEach((letter, n) => units.push({ drawing: here && !n ? glyph.id : blank, letter: rtl ? turned(letter) : letter, width: (xAdvance / letters.length) * whole }));
        else if (units.length) units[units.length - 1].width += xAdvance * whole;
        else start += xAdvance * scale;
        pen += xAdvance * scale;
      });
      const written = units.map((u) => code(u.drawing, u.letter, u.width)), gap = space ? code(blank, ' ', SPACE) : '';
      put(rtl ? gap + written.join('') : written.join('') + gap, rtl && space ? start - (SPACE / 1000) * size : start, y, size);
      for (const [path, left, base] of shapes) { doc.save(); doc.translate(left, base).scale(scale, -scale); doc.path(path).fill(); doc.restore(); }
    },

    /* letters that are read and not seen, over a picture of them */
    hidden(text: string, x: number, y: number, size: number, width: number, rtl: boolean): void {
      const letters = [...text], each = ((width / letters.length) * 1000) / size;
      if (rtl) letters.reverse();
      /* Chrome's reader skips a text of one letter that draws nothing, so one gets a second code without room */
      put(letters.map((letter) => code(blank, letter, each)).join('') + (letters.length === 1 ? code(blank, '\u200b', 0) : ''), x, y, size);
    },

    /* writes the font into the file */
    close(): void {
      const bytes = small.encode(), file = add({ Length1: bytes.length });
      file.end(bytes);
      const tag = String.fromCharCode(...hex(made % 65536).padStart(6, '0').split('').map((c) => 65 + parseInt(c, 16))), name = `${tag}+${(font.postscriptName ?? 'Font').replace(/[^\w-]/g, '_')}`, { bbox } = font;
      const about = add({
        Type: 'FontDescriptor', FontName: name, Flags: 4, FontBBox: [bbox.minX, bbox.minY, bbox.maxX, bbox.maxY].map((n) => n * whole), ItalicAngle: font.italicAngle, Ascent: font.ascent * whole, Descent: font.descent * whole,
        CapHeight: (font.capHeight || font.ascent) * whole, XHeight: (font.xHeight || 0) * whole, StemV: 0, FontFile2: file
      });
      about.end();

      const drawings = new Uint8Array(all.length * 2), map = add({});
      all.forEach((c, i) => { drawings[i * 2] = c.drawing >> 8; drawings[i * 2 + 1] = c.drawing & 255; });
      map.end(drawings);
      const low = add({
        Type: 'Font', Subtype: 'CIDFontType2', BaseFont: name, CIDSystemInfo: { Registry: new String('Adobe'), Ordering: new String('Identity'), Supplement: 0 },
        FontDescriptor: about, W: [0, all.map((c) => Number(c.width.toFixed(2)))], CIDToGIDMap: map
      });
      low.end();

      /* the letter of each code, at most 100 in one block */
      const lines = all.map((c, i) => `<${hex(i)}> <${hexOf(c.letter)}>`).slice(1), blocks: string[] = [], letters = add({});
      for (let i = 0; i < lines.length; i += 100) { const part = lines.slice(i, i + 100); blocks.push(`${part.length} beginbfchar\n${part.join('\n')}\nendbfchar`); }
      letters.end([
        '/CIDInit /ProcSet findresource begin', '12 dict begin', 'begincmap', '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def', '/CMapName /Adobe-Identity-UCS def', '/CMapType 2 def',
        '1 begincodespacerange', '<0000><ffff>', 'endcodespacerange', ...blocks, 'endcmap', 'CMapName currentdict /CMap defineresource pop', 'end', 'end'
      ].join('\n'));

      Object.assign(ref.data, { Type: 'Font', Subtype: 'Type0', BaseFont: name, Encoding: 'Identity-H', DescendantFonts: [low], ToUnicode: letters });
      ref.end();
    }
  };
}
