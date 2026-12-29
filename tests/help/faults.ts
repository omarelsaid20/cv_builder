import type { Page } from '@playwright/test';

/* What does not fit on this screen, one line each. The CV page and its small pictures are left out: they are a sheet of paper. */
export const faults = (page: Page): Promise<string[]> => page.evaluate(() => {
  const LEAST = 44, out: string[] = [], paper = (x: Element) => !!x.closest('.sheet,.small,.demo');
  const name = (x: Element) => `${x.tagName.toLowerCase()} "${(x.getAttribute('aria-label') ?? x.closest('label')?.textContent ?? x.textContent ?? '').trim().slice(0, 40)}"`;
  const seen = (x: Element) => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); return r.width > 1 && r.height > 1 && s.visibility === 'visible' && s.display !== 'none'; };

  /* wider than the window. These may be moved sideways: the row of groups, the row of templates, the big page */
  for (const x of [document.documentElement, ...document.querySelectorAll('body *')]) {
    if (paper(x) || x.matches('.pills,.tpls,.pv') || !seen(x)) continue;
    const s = getComputedStyle(x), moves = x === document.documentElement || /auto|scroll|hidden/.test(s.overflowX);
    if (moves && !x.closest('.choose') && x.scrollWidth > x.clientWidth + 1) out.push(`${x.tagName.toLowerCase()}.${x.className} is ${x.scrollWidth - x.clientWidth} too wide`);
  }

  const range = document.createRange();
  for (const x of document.querySelectorAll('button,a[href],input,select,[contenteditable]')) {
    if (paper(x) || !seen(x)) continue;
    const box = x.getBoundingClientRect();

    /* a text that sticks out of its button */
    if (x.matches('button,a')) {
      const walk = document.createTreeWalker(x, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        if (paper(node.parentElement!) || !node.textContent!.trim()) continue;
        range.selectNodeContents(node);
        const cut = node.parentElement!.closest('.cut')?.getBoundingClientRect(), all = [...range.getClientRects()].filter((r) => r.width > 0 && (!cut || r.bottom <= cut.bottom + 1));
        /* the box of a line is higher than its letters */
        const half = parseFloat(getComputedStyle(node.parentElement!).fontSize) * 0.6, over = Math.max(...all.flatMap((r) => { const middle = (r.top + r.bottom) / 2; return [box.left - r.left, r.right - box.right, box.top - middle + half, middle + half - box.bottom]; }));
        if (over > 1) out.push(`the text is ${Math.round(over)} too big for ${name(x)}`);
      }
    }

    /* too small for a finger. A tick counts with its label */
    const label = x.matches('input[type=checkbox],input[type=file]') ? x.closest('label')!.getBoundingClientRect() : box;
    if (label.width < LEAST - 0.1 || label.height < LEAST - 0.1) out.push(`${name(x)} is ${Math.round(label.width * 10) / 10} x ${Math.round(label.height * 10) / 10}`);
  }

  /* a control that is cut off at the side, where nothing can be moved */
  const wide = document.documentElement.clientWidth;
  for (const x of document.querySelectorAll('button,a[href],input,select,h1,h2,p')) {
    if (paper(x) || !seen(x) || x.closest('.pills,.tpls,.pv')) continue;
    const r = x.getBoundingClientRect();
    if (r.left < -1 || r.right > wide + 1) out.push(`${name(x)} is outside the window`);
  }
  return [...new Set(out)];
});
