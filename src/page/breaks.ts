/* Page breaks. The page is one tall column, and every page is a window on it. Our own code says where a window starts, because browsers do not agree. */
export type Piece = { top: number; bottom: number; tied?: true; glue?: true };      // tied: stays with the next one. glue: stays with the one before
export type Cut = { top: number; high: number; up: number; down: number };          // a window on the long column. up, down: free room at its edges

/* the page of each piece */
export function place(pieces: Piece[], high: number): number[] {
  const page: number[] = [], free = (i: number) => !pieces[i - 1].tied && !pieces[i].glue;
  for (let start = 0, n = 0; start < pieces.length; n++) {
    const top = n ? pieces[start].top : 0;
    let end = start;
    while (end < pieces.length && pieces[end].bottom - top <= high + 2) end++;      // 2 pixels: the engines differ by parts of a pixel
    if (end < pieces.length) {
      let j = end;
      while (j > start && !free(j)) j--;
      end = j > start ? j : Math.max(end, start + 1);
    }
    while (start < end) { page.push(n); start++; }
  }
  return page;
}

const ROOM = 6;

export function cuts(pieces: Piece[], high: number): Cut[] {
  if (!pieces.length) return [{ top: 0, high: 0, up: ROOM, down: ROOM }];
  const page = place(pieces, high), out: Cut[] = [];
  const room = (i: number) => (i > 0 && i < pieces.length ? Math.max(0, Math.min(ROOM, (pieces[i].top - pieces[i - 1].bottom) / 2)) : ROOM);
  for (let start = 0, end; start < pieces.length; start = end) {
    end = start;
    while (end < pieces.length && page[end] === page[start]) end++;
    const top = start ? pieces[start].top : 0;
    out.push({ top, high: pieces[end - 1].bottom - top, up: room(start), down: room(end) });
  }
  return out;
}

/* The pieces of a drawn column: one for each data-piece. "lines" is a paragraph, which may be cut between its lines, and so may anything that is taller than a page. */
export function measure(column: HTMLElement, scale: number, high: number): Piece[] {
  const zero = column.getBoundingClientRect().top;
  const box = (el: Element) => { const r = el.getBoundingClientRect(); return { top: (r.top - zero) / scale, bottom: (r.bottom - zero) / scale }; };

  const lines = (el: Element): Piece[] => {
    const { top, bottom } = box(el), n = Math.max(1, Math.round((bottom - top) / parseFloat(getComputedStyle(el).lineHeight))), one = (bottom - top) / n;
    return Array.from({ length: n }, (_, i) => ({ top: top + i * one, bottom: top + (i + 1) * one, ...((i === 1 || (i && i === n - 1)) && { glue: true as const }) }));
  };
  const split = (el: Element): Piece[] => {
    const blocks = [...el.children].filter((c) => !getComputedStyle(c).display.startsWith('inline') && getComputedStyle(c).position !== 'absolute');
    if (!blocks.length) return lines(el);
    const out: Piece[] = [];
    for (const c of blocks) for (const p of box(c).bottom - box(c).top > high ? split(c) : [{ ...box(c), ...(c.tagName === 'H2' && { tied: true as const }) }]) {
      const last = out.at(-1);
      if (last && p.top < last.bottom - 1) last.bottom = Math.max(last.bottom, p.bottom);      // side by side
      else out.push(p);
    }
    return out;
  };

  const out: Piece[] = [];
  const walk = (parent: Element) => {
    for (const el of parent.children) {
      const kind = el.getAttribute('data-piece');
      if (kind === null) { walk(el); continue; }
      const piece = box(el), all: Piece[] = kind === 'lines' ? lines(el) : piece.bottom - piece.top > high ? split(el) : [piece];
      if (kind === 'glue') all[0].glue = true;
      if (kind === 'tied') all[all.length - 1].tied = true;
      out.push(...all);
    }
  };
  walk(column);
  return out;
}
