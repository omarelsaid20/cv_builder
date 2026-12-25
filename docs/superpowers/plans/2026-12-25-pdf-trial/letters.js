/* TRIAL ONLY. A small letter writer on top of PDFKit: every code in the PDF stands for exactly one letter, and is exactly as wide as that letter on the page.
   So a reader that turns Arabic lines around letter by letter gets the right word, also for lam-alef and for fonts that draw the dots apart from the letters. */
HEX2 = (n) => n.toString(16).padStart(4, '0');

exactFont = function (doc, f) {
  const fk = f.fk, sub = fk.createSubset(), map = new Map(), list = [{ g: 0, u: '', w: 0 }], id = 'X' + (++nf), ref = doc.ref({}), K = 1000 / fk.unitsPerEm, blank = fk.glyphForCodePoint(32).id;
  if (!fk.__own) {   /* the same drawn letter can stand for more than one letter, so its meaning is kept for each use */
    const old = fk.getGlyph.bind(fk); fk.__own = 1;
    fk.getGlyph = (g, cps = []) => { const o = old(g, cps); return o && cps.length ? Object.create(o, { codePoints: { value: cps } }) : o ? Object.create(o, { codePoints: { value: [] } }) : o; };
  }
  const cid = (g, u, w) => { const k = g + '|' + u + '|' + w.toFixed(2); if (!map.has(k)) { map.set(k, list.length); list.push({ g: sub.includeGlyph(g), u, w }); } return map.get(k); };
  return {
    id, ref,
    draw(run, x, y, size, rtl, logical, endSpace) {
      const s = size / fk.unitsPerEm; let hex = '', pen = x, x0 = x; const shapes = [], units = [];
      const SW = 280, gap = () => HEX2(cid(blank, ' ', SW));
      if (endSpace && rtl) { hex += gap(); x0 -= SW / 1000 * size; }
      run.glyphs.forEach((g, n) => {
        const p = run.positions[n], own = [...(g.codePoints || [])], L = rtl ? own.reverse() : own, solid = L.length > 0 && !p.xOffset && !p.yOffset;
        if (!solid && g.path.commands.length) shapes.push([g, pen + p.xOffset * s, y - p.yOffset * s]);
        if (L.length) L.forEach((c, j) => units.push([solid && j === 0 ? g.id : blank, logical(String.fromCodePoint(c)), p.xAdvance / L.length * K]));
        else if (p.xAdvance) { if (units.length) units[units.length - 1][2] += p.xAdvance * K; else x0 += p.xAdvance * s; }   /* a part without a letter: its space goes to the letter before it */
        pen += p.xAdvance * s;
      });
      hex += units.map((q) => HEX2(cid(...q))).join('');
      if (endSpace && !rtl) hex += gap();
      doc.page.fonts[id] = ref; doc.addContent('BT 1 0 0 -1 ' + x0.toFixed(3) + ' ' + y.toFixed(3) + ' Tm /' + id + ' ' + size.toFixed(3) + ' Tf <' + hex + '> Tj ET');
      for (const [g, a, b] of shapes) { doc.save(); doc.translate(a, b).scale(s, -s); doc.path(g.path.toSVG()).fill(); doc.restore(); }
      return shapes.length;
    },
    close() {
      const file = doc.ref({}); file.end(sub.encode()); const name = String.fromCharCode(...[1, 2, 3, 4, 5, 6].map((n) => 65 + (id.charCodeAt(n % id.length) + n * 7) % 26)) + '+' + fk.postscriptName.replace(/ /g, '_'), b = fk.bbox;
      const d = doc.ref({ Type: 'FontDescriptor', FontName: name, Flags: 4, FontBBox: [b.minX * K, b.minY * K, b.maxX * K, b.maxY * K], ItalicAngle: 0, Ascent: fk.ascent * K, Descent: fk.descent * K, CapHeight: (fk.capHeight || fk.ascent) * K, XHeight: (fk.xHeight || 0) * K, StemV: 0, FontFile2: file }); d.end();
      const m = doc.ref({}), bytes = new Uint8Array(list.length * 2); list.forEach((c, n) => { bytes[n * 2] = c.g >> 8; bytes[n * 2 + 1] = c.g & 255; }); m.end(bytes);
      const low = doc.ref({ Type: 'Font', Subtype: 'CIDFontType2', BaseFont: name, CIDSystemInfo: { Registry: new String('Adobe'), Ordering: new String('Identity'), Supplement: 0 }, FontDescriptor: d, W: [0, list.map((c) => Math.round(c.w * 100) / 100)], CIDToGIDMap: m }); low.end();
      const u16 = (t) => Array.from({ length: t.length }, (_, n) => HEX2(t.charCodeAt(n))).join(''), L = list.map((c, n) => [n, c.u]).filter((x) => x[1]), part = [];
      for (let n = 0; n < L.length; n += 100) part.push(Math.min(100, L.length - n) + ' beginbfchar\n' + L.slice(n, n + 100).map(([c, t]) => '<' + HEX2(c) + '> <' + u16(t) + '>').join('\n') + '\nendbfchar');
      const cm = doc.ref({}); cm.end('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000><ffff>\nendcodespacerange\n' + part.join('\n') + '\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend');
      Object.assign(ref.data, { Type: 'Font', Subtype: 'Type0', BaseFont: name, Encoding: 'Identity-H', DescendantFonts: [low], ToUnicode: cm }); ref.end(); return list.length;
    }
  };
};