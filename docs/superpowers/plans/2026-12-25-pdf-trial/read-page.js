/* TRIAL ONLY, not product code. It reads the CV page as the browser drew it, line by line, and writes the same lines into a PDF with PDFKit. */
const AR = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;
const CDN = 'https://cdn.jsdelivr.net/fontsource/fonts/', FALL = 'IBM Plex Sans Arabic';
const store = new Map(), added = new Set(); let probe;

async function fontFile(fam, wt, part) {
  const key = fam + '|' + wt + '|' + part;
  if (!store.has(key)) store.set(key, (async () => {
    const r = await fetch(CDN + fam.toLowerCase().replace(/ /g, '-') + '@latest/' + part + '-' + wt + '-normal.ttf'); if (!r.ok) return null;
    const buf = await r.arrayBuffer(); probe = probe || new PDFDocument({ autoFirstPage: false });
    probe.registerFont(key, new Uint8Array(buf)); probe.font(key);
    return { key, buf, fk: probe._font.font, set: new Set(probe._font.font.characterSet.filter((c) => part !== 'arabic' || !/[A-Za-z]/.test(String.fromCodePoint(c)))) };   /* the Arabic part files hold a few loose English letters */
  })());
  return store.get(key);
}
const ranges = (set) => { const L = [...set].filter((c) => c > 31).sort((a, b) => a - b), out = []; let a = L[0], p = L[0]; for (const c of [...L.slice(1), Infinity]) { if (c === p + 1) { p = c; continue; } out.push('U+' + a.toString(16) + (p > a ? '-' + p.toString(16) : '')); a = p = c; } return out.join(','); };
const parts = {};      /* family|weight -> files in the order in which the browser looks into them */
async function useFont(fam, arabic) {
  if (added.has(fam)) return; added.add(fam);
  for (const wt of [400, 700]) {
    const F = [await fontFile(fam, wt, 'latin'), arabic && await fontFile(fam, wt, 'arabic')].filter(Boolean);
    parts[fam + '|' + wt] = [...F].reverse();
    for (const f of F) document.fonts.add(await new FontFace(fam, f.buf, { weight: String(wt), unicodeRange: ranges(f.set) }).load());
  }
}
const fileFor = (fams, wt, c) => { for (const fam of fams) for (const f of parts[fam + '|' + wt] || parts[fam + '|' + parseInt(wt)] || []) if (f.set.has(c)) return f; return null; };

const cv1 = document.createElement('canvas'); cv1.width = cv1.height = 1; const cx1 = cv1.getContext('2d', { willReadFrequently: true });
const seenC = {}; function rgba(c) { if (!seenC[c]) { cx1.clearRect(0, 0, 1, 1); cx1.fillStyle = c; cx1.fillRect(0, 0, 1, 1); const d = cx1.getImageData(0, 0, 1, 1).data; seenC[c] = [[d[0], d[1], d[2]], d[3] / 255]; } return seenC[c]; }

const bases = {};
function baseOf(cs) {   /* from the top of the letters' box down to the line that the letters stand on */
  const k = [cs.fontFamily, cs.fontWeight, cs.fontSize, cs.fontStyle].join('|');
  if (!(k in bases)) {
    const d = document.createElement('div'), t = document.createTextNode('x'), b = document.createElement('span');
    d.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;line-height:normal'; d.style.fontFamily = cs.fontFamily; d.style.fontWeight = cs.fontWeight; d.style.fontSize = cs.fontSize; d.style.fontStyle = cs.fontStyle;
    b.style.cssText = 'display:inline-block;width:0;height:0'; d.append(t, b); document.body.append(d);
    const g = document.createRange(); g.selectNodeContents(t); bases[k] = b.getBoundingClientRect().bottom - g.getBoundingClientRect().top; d.remove();
  }
  return bases[k];
}
const MIR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«' };
const meet = (r, c) => r.right > c.left && r.left < c.right && r.bottom > c.top && r.top < c.bottom;
const cut = (r, c) => ({ left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) });

/* pieces of one text that stand on one line, go in one direction and use one font file */
function pieces(node, fams, wt) {
  const s = node.data, g = document.createRange(), out = []; let cur = null;
  for (let n = 0, m; n < s.length; n = m) {
    m = n + 1; while (m < s.length && (/\p{M}/u.test(s[m]) || (s[m] >= '\udc00' && s[m] <= '\udfff'))) m++;
    g.setStart(node, n); g.setEnd(node, m); const q = [...g.getClientRects()], r = q.find((x) => x.width > 0) || q[0]; if (!r) { cur = null; continue; }
    const ch = s.slice(n, m).replace(/\s/g, ' '), f = fileFor(fams, wt, ch.codePointAt(0)) || (ch === ' ' && cur ? cur.f : null);
    if (r.width === 0 && ch === ' ') continue;
    if (cur && f === cur.f && Math.abs(r.top - cur.t) < 2) {
      const mid = (r.left + r.right) / 2, ltr = Math.abs(r.left - cur.r) < 1.7 && mid >= cur.m, rtl = Math.abs(r.right - cur.l) < 1.7 && mid <= cur.m;   /* WebKit gives whole pixels for single letters */
      if (ltr && cur.d >= 0) { cur.s += ch; cur.r = r.right; cur.d = 1; cur.m = mid; cur.n1 = m; continue; }
      if (rtl && cur.d <= 0) { cur.s += ch; cur.l = r.left; cur.d = -1; cur.m = mid; cur.n1 = m; continue; }
    }
    cur = { s: ch, l: r.left, r: r.right, t: r.top, b: r.bottom, d: 0, f, m: (r.left + r.right) / 2, n0: n, n1: m }; out.push(cur);
  }
  for (const p of out) { g.setStart(node, p.n0); g.setEnd(node, p.n1); const L = [...g.getClientRects()].filter((x) => x.width > 0 && Math.abs(x.top - p.t) < 2); if (L.length) { p.l = Math.min(...L.map((x) => x.left)); p.r = Math.max(...L.map((x) => x.right)); } }
  return out;
}

function prep(root) {   /* the drawn lines of titles become real elements, so that they have a place that can be read */
  const st = document.createElement('style'); st.textContent = '.hs-short>span::after,.hs-mid::before,.hs-mid::after{display:none!important}'; document.head.append(st);
  root.querySelectorAll('.hs-short>span').forEach((x) => { const i = document.createElement('i'); i.style.cssText = 'display:block;width:2.2em;height:3px;margin-top:3px;background:' + (x.closest('.side.full') ? '#fff' : 'var(--c)'); x.append(i); });
  root.querySelectorAll('.hs-mid').forEach((x) => { for (const w of ['prepend', 'append']) { const i = document.createElement('i'); i.style.cssText = 'flex:1;border-top:1px solid;opacity:.6'; x[w](i); } });
  root.querySelectorAll('li').forEach((x) => { if (getComputedStyle(x).display === 'list-item') x.dataset.dot = 1; });
}

async function toPdf(root, meta) {
  const st = { runs: 0, worst: 0, worstAt: '', missing: [], words: [], t0: performance.now(), actual: meta.actual };
  const doc = new PDFDocument({ autoFirstPage: false, margin: 0, lang: meta.lang, displayTitle: true, info: { Title: meta.title }, pdfVersion: '1.7' });
  const out = []; doc.on('data', (b) => out.push(b)); const done = new Promise((r) => doc.on('end', r)), reg = new Set();
  const S = 595.28 / PW, own1 = new Map(); let O;
  const X = (x) => x - O.left, Y = (y) => y - O.top;
  const rect = (r, rad) => { const w = r.right - r.left, hh = r.bottom - r.top; return rad ? doc.roundedRect(X(r.left), Y(r.top), w, hh, Math.min(rad, w / 2, hh / 2)) : doc.rect(X(r.left), Y(r.top), w, hh); };
  const fill = (c, op) => { const [q, a] = rgba(c); doc.fillColor(q, a * op); };
  function box(el, cs, clip, op) {
    const side = ['Top', 'Right', 'Bottom', 'Left'].map((k) => [parseFloat(cs['border' + k + 'Width']) || 0, cs['border' + k + 'Color']]), rad = parseFloat(cs.borderTopLeftRadius) || 0, bg = rgba(cs.backgroundColor)[1] > 0;
    if (!bg && !side.some((x) => x[0])) return;
    for (const q of el.getClientRects()) {
      if (!meet(q, clip)) continue; const r = cut(q, clip);
      if (bg) { rect(r, rad); fill(cs.backgroundColor, op); doc.fill(); }
      if (side.every((x) => x[0])) { const w = side[0][0], [c, a] = rgba(side[0][1]); rect({ left: r.left + w / 2, top: r.top + w / 2, right: r.right - w / 2, bottom: r.bottom - w / 2 }, rad); doc.lineWidth(w).strokeColor(c, a * op).stroke(); }
      else side.forEach(([w, c], n) => { if (!w) return; rect(n === 0 ? { ...r, bottom: r.top + w } : n === 2 ? { ...r, top: r.bottom - w } : n === 1 ? { ...r, left: r.right - w } : { ...r, right: r.left + w }); fill(c, op); doc.fill(); });
    }
  }
  function text(node, clip, op) {
    const cs = getComputedStyle(node.parentElement), size = parseFloat(cs.fontSize), wt = (Number(cs.fontWeight) >= 600 ? 700 : 400) + (cs.fontStyle === 'italic' ? 'i' : ''), fams = cs.fontFamily.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')), base = baseOf(cs);
    const list = pieces(node, fams, wt), own = cs.direction === 'rtl' ? -1 : 1;
    list.forEach((p, n) => { if (p.d || /[\p{L}\p{N}]/u.test(p.s)) return; const a = list[n - 1], b = list[n + 1], da = a ? a.d || own : own, db = b ? b.d || own : own; p.d = da === db ? da : own; });
    for (const [n, p] of list.entries()) {
      const mid = { left: (p.l + p.r) / 2, right: (p.l + p.r) / 2 + .1, top: (p.t + p.b) / 2, bottom: (p.t + p.b) / 2 + .1 }; if (!meet(mid, clip)) continue;
      const prev = st.last; st.last = p; st.words.push((prev && Math.abs(prev.t - p.t) < 4 && (Math.abs(prev.r - p.l) < 1.7 || Math.abs(prev.l - p.r) < 1.7) ? '' : ' ') + p.s); if (!p.f) { if (p.s.trim()) st.missing.push(p.s); continue; }
      if (!reg.has(p.f.key)) { reg.add(p.f.key); doc.registerFont(p.f.key, new Uint8Array(p.f.buf)); }
      const str = p.d < 0 ? p.s.replace(/[()[\]{}<>«»]/g, (c) => MIR[c]) : p.s, w = p.f.fk.layout(str, []).advanceWidth / p.f.fk.unitsPerEm * size, off = Math.abs(w - (p.r - p.l));
      st.runs++;
      if (meta.exact) {
        if (!own1.has(p.f.key)) own1.set(p.f.key, exactFont(doc, p.f)); fill(cs.color, op); const rtl = p.d < 0;
        st.shapes = (st.shapes || 0) + own1.get(p.f.key).draw(rtl ? p.f.fk.layout(str, [], 'arab', null, 'rtl') : p.f.fk.layout(str, [], undefined, null, 'ltr'), X(p.l), Y(p.t) + base, size, rtl, (c) => (rtl ? MIR[c] || c : c), n === list.length - 1);
        continue;
      }
      if (off > st.worst) { st.worst = off; st.worstAt = p.f.key + ' ' + p.s + ' ' + w.toFixed(2) + ' / ' + (p.r - p.l).toFixed(2); }
      doc.font(p.f.key).fontSize(size); fill(cs.color, op);
      if (meta.actual && p.d < 0) doc.markContent('Span', { actual: p.s });
      doc.text(str, X(p.l), Y(p.t) + base, { lineBreak: false, baseline: 'alphabetic', features: [] });
      if (meta.actual && p.d < 0) doc.endMarkedContent();
    }
  }
  function dot(li, clip, op) {   /* the round point of a list, where Chrome puts it */
    const w = document.createTreeWalker(li, 4); let t; while ((t = w.nextNode()) && !t.data.trim()); if (!t) return;
    const cs = getComputedStyle(li), g = document.createRange(); g.setStart(t, 0); g.setEnd(t, 1); const r = g.getClientRects()[0]; if (!r || !meet(r, clip)) return;
    const asc = Math.round(baseOf(cs)), size = (asc * 2 / 3 + 1) / 2, off = asc * 2 / 3 + 1, b = [...li.getClientRects()].find((x) => meet(x, r)) || li.getBoundingClientRect();
    const x = cs.direction === 'rtl' ? b.right + off - size / 2 : b.left - off + size / 2, y = r.top + 3 * (asc - asc * 2 / 3) / 2 + size / 2;
    fill(li.closest('.side.full') ? '#fff' : cs.getPropertyValue('--c'), op); doc.circle(X(x), Y(y), size / 2).fill();
  }
  async function image(el, cs, clip) {
    const r = el.getBoundingClientRect(); if (!meet(r, clip)) return;
    const c = document.createElement('canvas'), n = 480; c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n);
    const iw = el.naturalWidth || n, ih = el.naturalHeight || n, k = Math.max(n / iw, n / ih); g.drawImage(el, (n - iw * k) / 2, (n - ih * k) / 2, iw * k, ih * k);
    doc.save(); const rad = cs.borderTopLeftRadius.endsWith('%') ? r.width / 2 : parseFloat(cs.borderTopLeftRadius) || 0; rect(r, rad); doc.clip(); doc.image(c.toDataURL('image/jpeg', .9), X(r.left), Y(r.top), { width: r.width, height: r.height }); doc.restore();
  }
  function icon(el, cs, clip, op) {
    const r = el.getBoundingClientRect(); if (!meet(r, clip)) return; const [c, a] = rgba(cs.color);
    doc.save(); doc.translate(X(r.left), Y(r.top)).scale(r.width / 24);
    el.querySelectorAll('path').forEach((p) => doc.path(p.getAttribute('d')).lineWidth(Number(el.getAttribute('stroke-width'))).lineCap('round').lineJoin('round').strokeColor(c, a * op).stroke()); doc.restore();
  }
  async function walk(n, clip, op) {
    if (n.nodeType === 3) { if (n.data.trim()) text(n, clip, op); return; }
    if (n.nodeType !== 1) return; const cs = getComputedStyle(n); if (cs.display === 'none') return;
    if (n.tagName.toLowerCase() === 'svg') return icon(n, cs, clip, op); if (n.tagName === 'IMG') return image(n, cs, clip);
    if (!n.classList.contains('flow')) { const R = [...n.getClientRects()]; if (R.length && !R.some((r) => meet(r, clip))) return; }
    op *= Number(cs.opacity); box(n, cs, clip, op); if (n.dataset.dot) dot(n, clip, op);
    if (cs.overflowX === 'hidden') clip = cut(n.getBoundingClientRect(), clip);
    for (const c of n.childNodes) await walk(c, clip, op);
  }
  const pages = root.querySelectorAll('.pg'); st.pages = pages.length; st.byPage = [];
  for (const pg of pages) {
    doc.addPage({ size: 'A4', margin: 0 }); doc.scale(S); const sheet = pg.querySelector('.sheet'); O = sheet.getBoundingClientRect(); st.words = []; st.last = null;
    await walk(sheet, O, 1); st.byPage.push(st.words.join('').replace(/\s+/g, ' ').trim());
  }
  st.codes = [...own1.values()].map((x) => x.close());
  doc.end(); await done; st.ms = Math.round(performance.now() - st.t0);
  const all = new Uint8Array(out.reduce((a, b) => a + b.length, 0)); let at = 0; for (const b of out) { all.set(b, at); at += b.length; }
  let bin = ''; for (let n = 0; n < all.length; n += 32768) bin += String.fromCharCode(...all.subarray(n, n + 32768));
  delete st.words; delete st.last; delete st.t0; return { ...st, bytes: all.length, pdf: btoa(bin) };
}

FONTS.flat().forEach((f) => { loaded[f[1]] = 1; }); loaded[FALL] = 1;   /* the page takes the same files as the PDF, not Google's */
let shown;
async function show({ tpl, i, cv = 0, over = {}, jobs = 0 }) {
  const c = (window.EX2 || EXAMPLES)()[cv], look = { tpl, over }, v = lookOf(look);
  if (jobs) { const w = c.secs.find((s) => s.k === 'work'); w.items = Array.from({ length: jobs }, (_, n) => ({ ...w.items[n % w.items.length], id: 'j' + n })); }
  await useFont(FALL, true); for (const f of [fontOf(v, i), headFont(v, i)]) await useFont(f[1], i === 0);
  await document.fonts.ready; document.documentElement.lang = i ? 'en' : 'ar'; document.documentElement.dir = i ? 'ltr' : 'rtl';
  if (shown) shown.unmount(); const root = document.getElementById('root'); shown = ReactDOM.createRoot(root); shown.render(h(Pages, { me: c.me, secs: c.secs, look, i, k: 1 }));
  for (let n = 0; n < 12; n++) await new Promise((r) => requestAnimationFrame(r));
  await Promise.all([...root.querySelectorAll('img')].map((x) => x.decode().catch(() => 0))); prep(root);
  await new Promise((r) => requestAnimationFrame(r)); return c.me.name[i];
}
window.trial = async (o) => { const name = await show(o); return toPdf(document.getElementById('root'), { lang: o.i ? 'en' : 'ar', title: name, actual: o.actual, exact: o.exact }); };

/* every font: does PDFKit join and measure the letters like the browser? */
window.widths = async () => {
  const T = [['مهندسة مدنية بخبرة في الإشراف على المواقع', 'لا إله، الآلات والأسلاك والإضاءة لأعمال اللامركزية', 'مسؤولةٌ عن فريقٍ من ١٢ مهندسًا، ثمّ مُنسِّقة', 'الله محمد صلى مجلة خطة كلية بيئة شيء رؤوس', 'التحقق من جودة التنفيذ ومطابقته للمواصفات'], ['Civil engineer, 6 years on site: AVATAR Toyota WAVE', 'Office affluent efficient fjord first flow', 'Led 12 people – “quality” & cost (2019–2024)']];
  const c = document.createElement('canvas').getContext('2d'), out = [];
  for (const i of [0, 1]) for (const f of FONTS[i]) { await useFont(f[1], i === 0); await document.fonts.load('400 100px "' + f[1] + '"'); for (const wt of [400, 700]) {
    const F = parts[f[1] + '|' + wt]; let worst = 0, at = '', lost = '';
    for (const t of T[i]) for (const w of t.split(' ')) { const use = F.find((x) => [...w].every((ch) => x.set.has(ch.codePointAt(0)))); if (!use) { lost += w + ' '; continue; } c.font = wt + ' 100px "' + f[1] + '"'; const a = c.measureText(w).width, b = use.fk.layout(w, []).advanceWidth / use.fk.unitsPerEm * 100; const d = Math.abs(a - b) / a; if (d > worst) { worst = d; at = w; } }
    out.push([f[1], wt, (worst * 100).toFixed(2) + '%', at, lost.trim(), F.map((x) => x.key.split('|')[2] + (x.set.has(32) ? '+space' : '') + ' ' + Math.round(x.buf.byteLength / 1024) + 'K').join(' ')]);
  } }
  return out;
};
