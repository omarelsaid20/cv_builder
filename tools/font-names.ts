/* Draws the name of every font of the list in its own letters, for the Design tab. So nobody loads a font only to see its name.
   Runs by itself before "npm run dev" and "npm run build". */
import { readFileSync, writeFileSync } from 'node:fs';
import { create, type Font } from 'fontkit';
import { packageOf } from '../src/lists/check.ts';
import { lists } from '../src/lists/index.ts';

const SIZE = 19, PLACE = 'src/lists/font-names.json';      // pixels
const round = (x: string) => String(Math.round(Number(x) * 10) / 10);

const drawn = lists.fonts.map((fonts, lang) => {
  const all = fonts.map(({ key, family, name, scale }) => {
    const pack = packageOf(family), file = `node_modules/@fontsource/${pack}/files/${pack}-${lang ? 'latin' : 'arabic'}-400-normal.woff`;
    const font = create(readFileSync(file)) as Font, run = lang ? font.layout(name) : font.layout(name, [], 'arab', undefined, 'rtl'), size = (SIZE * scale) / font.unitsPerEm;
    let pen = 0;
    const paths = run.glyphs.map((glyph, n) => {      // from left to right, also in Arabic
      const { xAdvance, xOffset, yOffset } = run.positions[n], path = glyph.path.transform(size, 0, 0, -size, (pen + xOffset) * size, -yOffset * size);
      pen += xAdvance;
      return path;
    }).filter((path) => path.commands.length);
    return { key, paths, width: Math.ceil(pen * size), top: Math.min(...paths.map((p) => p.bbox.minY)), bottom: Math.max(...paths.map((p) => p.bbox.maxY)) };
  });
  /* one height for all names of a language, so that they stand on the same line */
  const top = Math.floor(Math.min(...all.map((x) => x.top))), height = Math.ceil(Math.max(...all.map((x) => x.bottom))) - top;
  return all.map(({ key, paths, width }) => [key, { width, height, path: paths.map((p) => p.translate(0, -top).toSVG().replace(/-?\d+\.\d+/g, round)).join('') }]);
});

const text = `${JSON.stringify(Object.fromEntries(drawn.flat()), null, 1)}\n`;
let old = '';
try { old = readFileSync(PLACE, 'utf8'); } catch { /* the first time */ }
if (text !== old) { writeFileSync(PLACE, text); console.log(`${PLACE}: ${drawn.flat().length} names`); }
