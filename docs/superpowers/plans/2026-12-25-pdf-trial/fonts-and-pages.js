/* TRIAL ONLY. 1) Ready WOFF font files, used as they are, for the page and for the PDF. 2) Pages drawn as windows over one tall column, cut by our own code. */
const RNG = {}; const slug = (f) => f.toLowerCase().replace(/ /g, '-');
const inRange = (txt) => { const L = txt.split(',').map((x) => x.replace('U+', '').split('-').map((y) => parseInt(y, 16))); return (c) => L.some(([a, b]) => c >= a && c <= (b || a)); };
const LISTS = { arabic: 'U+20,U+A0,U+600-6FF,U+750-77F,U+870-88E,U+890-891,U+897-8E1,U+8E3-8FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',
  latin: 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF' };
const INR = Object.fromEntries(Object.entries(LISTS).map(([k, t]) => [k, inRange(t)]));
fontFile = async function (fam, wt, part, it = '') {
  const key = fam + '|' + wt + it + '|' + part;
  if (!store.has(key)) store.set(key, (async () => {
    const r = await fetch('https://cdn.jsdelivr.net/npm/@fontsource/' + slug(fam) + '@5.3.1/files/' + slug(fam) + '-' + part + '-' + wt + '-' + (it ? 'italic' : 'normal') + '.woff'); if (!r.ok) return null;
    const buf = await r.arrayBuffer(); probe = probe || new PDFDocument({ autoFirstPage: false }); probe.registerFont(key, new Uint8Array(buf)); probe.font(key);
    return { key, part, buf, fk: probe._font.font, set: new Set(probe._font.font.characterSet.filter(INR[part])) };
  })());
  return store.get(key);
};
useFont = async function (fam, arabic) {
  if (added.has(fam)) return; added.add(fam);
  for (const it of arabic || fam === FALL ? [''] : ['', 'i']) for (const wt of [400, 700]) {
    const F = (await Promise.all(['latin', arabic && 'arabic'].filter(Boolean).map((x) => fontFile(fam, wt, x, it)))).filter(Boolean); parts[fam + '|' + wt + it] = [...F].reverse();
    for (const f of F) document.fonts.add(await new FontFace(fam, f.buf, { weight: String(wt), style: it ? 'italic' : 'normal', unicodeRange: LISTS[f.part] }).load());
  }
};
{ const st = document.createElement('style'); st.textContent = '.sheet{font-synthesis:none}.hs-short>span::after,.hs-mid::before,.hs-mid::after{display:none!important}'; document.head.append(st); }
/* the English examples get slanted, strong and slanted strong words, and one Arabic word that is asked to slant */
{ const tilt = (x) => x.replace(/<li>(\w+) (\w+) (\w+)/g, '<li><i>$1 $2</i> <b><i>$3</i></b>').replace(/<p>(\w+) (\w+)/g, '<p><i>$1 $2 نيل</i>'); window.TILT = 0;
  window.EX2 = () => EXAMPLES().map((c) => (window.TILT ? { ...c, secs: c.secs.map((s) => ({ ...s, x: [s.x[0], tilt(s.x[1])], items: s.items.map((y) => ({ ...y, x: [y.x[0], tilt(y.x[1])] })) })) } : c)); }
function cutsOf(fl, high, k) {
  const T = fl.getBoundingClientRect().top, B = unitsOf(fl).flatMap((u) => { const r = u.el.getBoundingClientRect(), t = (r.top - T) / k, hh = r.height / k; if (!u.para) return [{ t, b: t + hh, tied: u.tied, glue: u.glue }]; const n = Math.max(1, Math.round(hh / parseFloat(getComputedStyle(u.el).lineHeight))), h1 = hh / n; return Array.from({ length: n }, (_, q) => ({ t: t + q * h1, b: t + (q + 1) * h1, glue: q > 0 && (q === 1 || q === n - 1) })); });
  if (!B.length) return [{ top: 0, high: 0, up: 6, down: 6 }];
  const P = place(B, high), out = []; for (let s = 0, e; s < B.length; s = e) { e = s; while (e < B.length && P[e] === P[s]) e++; const top = s ? B[s].t : 0; out.push({ top, high: B[e - 1].b - top, up: s ? Math.max(0, Math.min(6, (B[s].t - B[s - 1].b) / 2)) : 6, down: e < B.length ? Math.max(0, Math.min(6, (B[e].t - B[e - 1].b) / 2)) : 6 }); }
  return out;
}
Pages = function ({ me, secs, look, i, k }) {
  const root = useRef(), [m, setM] = useState({ hh: 0, cuts: [[{ top: 0, high: 900, up: 6, down: 6 }], []] });
  const v = lookOf(look), p = plan(v, i), f = fontOf(v, i), hf = headFont(v, i), rtl = i === 0;
  const band = v.head === 'band', high = PH - 2 * p.my;
  useLayoutEffect(() => { const r = root.current, hh = r.querySelector('.hd').offsetHeight, cuts = ['main', 'side'].map((n) => { const x = r.querySelector('[data-p="0"] .' + n + ' .flow'); return x ? cutsOf(x, high, k) : []; }), nu = JSON.stringify({ hh, cuts }); if (nu !== JSON.stringify(m)) setM({ hh, cuts }); });
  const live = secs.filter((s) => !s.off), sideS = p.side ? live.filter((s) => s.side) : [], mainS = p.side ? live.filter((s) => !s.side) : live, N = Math.max(...m.cuts.map((x) => x.length), 1);
  const px = (x) => x * PT * f[3], hx = (x) => x * PT * hf[3] + 'px', fam = (x) => "'" + x[1] + "','IBM Plex Sans Arabic',sans-serif", top = band ? m.hh + v.sg * PT * 1.1 - p.my : m.hh + v.sg * PT;
  const css = { '--c': v.c, '--fs': px(v.ts) + 'px', '--hz': hx(v.ts + v.hz), '--nz': hx(v.ts + v.nz), '--hf': fam(hf), '--jz': px(v.ts + Math.min(4, v.nz / 4)) + 'px', '--lh': (v.lh / Math.sqrt(f[3])).toFixed(3), '--sg': v.sg * PT + 'px', fontFamily: fam(f), textRendering: window.GEO ? 'geometricPrecision' : undefined };
  const flow = (at, name, space, kids, cut) => cut && h('div.win', { key: name, className: name, style: { left: at.l - 12, top: p.my - cut.up, width: at.w + 24, height: cut.up + cut.high + cut.down } }, h('div.flow', { 'data-w': at.w, style: { width: at.w, top: cut.up, columnGap: 0, transform: 'translateY(' + -cut.top + 'px)' } }, space > 0 && h('div', { style: { height: space } }), kids));
  const list = (L, side) => L.map((s) => h(Section, { key: s.id, s, i, v, side })), sideTop = p.full ? top : 0, photo = !p.full && v.ph !== 'none' && me.photo;
  const sideKids = p.side && [photo && h('img.ph', { key: 'ph', src: me.photo, alt: '', className: v.ph }), !p.full && h('section', { key: 'ct' }, h('div.keep', null, h('h2', { className: 'hs-' + (v.hs === 'margin' ? 'plain' : v.hs) }, h('span', null, TX.contact[i])), h('div.hit', null, h(Contacts, { me, i, v, col: true })))), list(sideS, true)];
  return h('div.pages', { ref: root }, Array.from({ length: N }, (_, pg) => h('div.pg', { key: pg, 'data-p': pg, style: { width: PW * k, height: PH * k } }, h('div.sheet', { dir: rtl ? 'rtl' : 'ltr', lang: rtl ? 'ar' : 'en', className: 'hm-' + (v.hs === 'margin' ? 1 : 0) + ' dt-' + v.date, style: { ...css, transform: 'scale(' + k + ')' } },
    p.tint && h('div.back', { className: v.sc, style: { width: p.box, [p.right ? 'right' : 'left']: 0, top: band && !pg ? m.hh : 0 } }), !pg && h(Head, { me, i, v, p, tidy: true }), flow(p.main, 'main', top, list(mainS), m.cuts[0][pg]), p.side && flow(p.side, 'side ' + (p.tint ? v.sc : ''), sideTop, sideKids, m.cuts[1][pg])))));
};
window.allText = () => { const q = document.querySelector('[data-p="0"] .sheet'); return [q.querySelector('.hd'), ...q.querySelectorAll('.flow')].map((x) => { const w = document.createTreeWalker(x, 4), L = []; let n; while ((n = w.nextNode())) L.push(n.data); return L.join(' '); }).join(' '); };
