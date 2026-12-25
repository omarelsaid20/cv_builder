/* TRIAL ONLY. Page breaks made by our own code, compared with the breaks that the browser makes with its columns */
const lineRects = (p) => { const g = document.createRange(); g.selectNodeContents(p); const L = []; for (const r of g.getClientRects()) { if (!r.width) continue; const q = L[L.length - 1]; if (q && Math.abs(q.top - r.top) < 6 && Math.abs(q.left - r.left) < 900 && q.pg === Math.round(r.left / 834)) continue; L.push({ top: r.top, left: r.left, pg: Math.round(r.left / 834) }); } return L; };
function unitsOf(fl) {
  const U = []; (function walk(n) { for (const c of n.children) {
    if (c.matches('.keep,.eh,.ls,img,li')) { const li = c.tagName === 'LI'; U.push({ el: c, tied: c.classList.contains('tied'), glue: li && !!c.previousElementSibling && !c.nextElementSibling }); continue; }
    if (c.tagName === 'P') { U.push({ el: c, para: true }); continue; }
    if (!c.children.length && !c.textContent.trim()) { if (c.getBoundingClientRect().height) U.push({ el: c }); continue; }
    walk(c); } })(fl); return U;
}
function place(B, high) {   /* B: { t, b, tied, glue } ; a page takes 2 pixels more than its room */
  const page = [], ok = (i) => !B[i - 1].tied && !B[i].glue; let s = 0, pg = 0;
  while (s < B.length) { const top = pg ? B[s].t : 0; let i = s; while (i < B.length && B[i].b - top <= high + 2) i++;
    if (i < B.length) { let j = i; while (j > s && !ok(j)) j--; i = j > s ? j : Math.max(i, s + 1); }
    for (let k = s; k < i; k++) page.push(pg); pg++; s = i; }
  return page;
}
window.breaks = async (o) => {
  await show(o); const root = document.getElementById('root'), res = [];
  for (const fl of root.querySelectorAll('[data-p="0"] .flow')) {
    const high = parseFloat(fl.style.height), w = Number(fl.dataset.w), U = unitsOf(fl), F0 = fl.getBoundingClientRect(), rtl = getComputedStyle(fl).direction === 'rtl';
    const colOf = (r) => Math.round((rtl ? F0.left + w - r.right : r.left - F0.left) / (w + GAP));
    const cols = U.flatMap((u) => u.para ? (() => { const g = document.createRange(); g.selectNodeContents(u.el); const L = []; let last; for (const r of g.getClientRects()) { if (!r.width) continue; const c = Math.floor(((rtl ? F0.left + w - r.right : r.left - F0.left) + 20) / (w + GAP)); if (last && last.c === c && Math.abs(last.t - r.top) < 6) continue; last = { c, t: r.top }; L.push(c); } return L; })() : [colOf(u.el.getClientRects()[0] || u.el.getBoundingClientRect())]);
    const measure = () => { const T = fl.getBoundingClientRect().top; return U.flatMap((u) => { const r = u.el.getBoundingClientRect(); if (!u.para) return [{ t: r.top - T, b: r.bottom - T, tied: u.tied, glue: u.glue }]; const n = Math.max(1, Math.round(r.height / parseFloat(getComputedStyle(u.el).lineHeight))), h1 = r.height / n; return Array.from({ length: n }, (_, k) => ({ t: r.top - T + k * h1, b: r.top - T + (k + 1) * h1, glue: k > 0 && (k === 1 || k === n - 1) })); }); };
    fl.style.height = '200000px'; const A = measure();
    for (const e of [...fl.querySelectorAll('*')]) { const cs = getComputedStyle(e); if (cs.lineHeight.endsWith('px')) e.style.lineHeight = Math.round(parseFloat(cs.lineHeight)) + 'px'; for (const k of ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'rowGap', 'borderTopWidth', 'borderBottomWidth']) if (cs[k].endsWith('px') && parseFloat(cs[k]) % 1) e.style[k] = Math.round(parseFloat(cs[k])) + 'px'; }
    const B = measure(); res.push({ cols, raw: place(A, high), whole: place(B, high), hA: A.map((x) => +(x.b - x.t).toFixed(2)), hB: B.map((x) => +(x.b - x.t).toFixed(2)), tB: B.map((x) => +x.t.toFixed(2)) });
  }
  return res;
};
