/* Undo and Redo for one open CV. Every step keeps the whole CV; unchanged parts are shared, so this costs little. */
import type { Cv } from '../cv/types.ts';

const STEPS = 80;

/* turn grows when words changed without typing (Undo, Redo, another window): the open fields are then drawn again */
export type History = { now: Cv; past: Cv[]; next: Cv[]; tag: string; turn: number };

export const begin = (cv: Cv): History => ({ now: cv, past: [], next: [], tag: '', turn: 0 });

/* the same tag again is the same step */
export function change(h: History, make: (now: Cv) => Cv, tag = ''): History {
  const now = make(h.now);
  if (now === h.now) return h;
  return { now, past: tag && tag === h.tag ? h.past : [...h.past, h.now].slice(-STEPS), next: [], tag, turn: h.turn };
}

/* Not a step. If the last step changed nothing after all, that step goes away. */
export function amend(h: History, make: (now: Cv) => Cv): History {
  const now = make(h.now), last = h.past.at(-1);
  if (last && JSON.stringify(last) === JSON.stringify(now)) return { ...h, now: last, past: h.past.slice(0, -1), tag: '' };
  return now === h.now ? h : { ...h, now };
}

export function undo(h: History): History {
  const last = h.past.at(-1);
  return last ? { now: last, past: h.past.slice(0, -1), next: [...h.next, h.now], tag: '', turn: h.turn + 1 } : h;
}

export function redo(h: History): History {
  const last = h.next.at(-1);
  return last ? { now: last, past: [...h.past, h.now], next: h.next.slice(0, -1), tag: '', turn: h.turn + 1 } : h;
}
