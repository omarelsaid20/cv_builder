/* Everything that the screens know and do. No React here. */
import { EXAMPLES } from '../cv/examples.ts';
import { copyCv, newCv, newId } from '../cv/make.ts';
import type { Cv, Lang } from '../cv/types.ts';
import type { TextKey } from '../texts.ts';
import * as history from './history.ts';
import type { History } from './history.ts';
import type { Saved, Store } from './store.ts';

export type State = { lang: Lang; saved: Saved[]; bin: Saved[]; open: History | null; kept: boolean; notice: null | { text: TextKey; undo?: true } };

export type App = {
  get(): State; on(fn: () => void): () => void;
  settled(): Promise<void>;                  // everything is written
  setLang(lang: Lang): void; tell(notice: State['notice']): void;
  create(template: string): string; add(cv: Cv): string; copy(id: string): void; remove(id: string): void;
  bringBack(): void; emptyBin(): void;       // deleted CVs wait in the bin, in memory only
  openCv(id: string): void; closeCv(): void;
  change(make: (now: Cv) => Cv, tag?: string): void; amend(make: (now: Cv) => Cv): void; undo(): void; redo(): void;
};

const inOrder = (all: Saved[]): Saved[] => [...all].sort((a, b) => a.order - b.order);
const example = (id: string): Cv | undefined => EXAMPLES.find((x) => x.id === id);

export async function createApp(store: Store, lang: Lang): Promise<App> {
  const read = await store.all().catch(() => undefined);
  let state: State = { lang, saved: inOrder(read ?? []), bin: [], open: null, kept: store.kept && !!read, notice: null };
  const listeners = new Set<() => void>();
  function set(more: Partial<State>) { state = { ...state, ...more }; for (const fn of listeners) fn(); }

  /* One work after the other. Of many changes of one CV only the newest is written. */
  let line = Promise.resolve(), asked = false;
  const waiting = new Map<string, Saved | null>(), failed = new Set<string>();
  const next = (work: () => Promise<void>) => { line = line.then(work); };
  function write(id: string, saved: Saved | null) {
    if (!asked) { asked = true; globalThis.navigator?.storage?.persist?.().catch(() => false); }
    waiting.set(id, saved);
    next(async () => {
      const newest = waiting.get(id);
      if (newest === undefined) return;
      waiting.delete(id);
      try { await (newest ? store.put(newest) : store.remove(id)); failed.delete(id); } catch { failed.add(id); }
      const kept = store.kept && !!read && !failed.size;
      if (kept !== state.kept) set({ kept });
    });
  }

  store.onOther((id) => next(async () => {
    const theirs = (await store.all().catch(() => undefined))?.find((x) => x.id === id);
    if (waiting.has(id)) return;             // ours is newer
    const { open } = state, rest = state.saved.filter((x) => x.id !== id);
    set({
      saved: theirs ? inOrder([...rest, theirs]) : rest,
      open: open?.now.id === id && theirs ? { ...history.change(open, () => theirs.cv), turn: open.turn + 1 } : open
    });
  }));

  const first = () => (state.saved[0]?.order ?? 0) - 1;
  function keep(cv: Cv, order: number): string {
    const saved: Saved = { id: cv.id, order, version: 1, cv };
    set({ saved: inOrder([...state.saved.filter((x) => x.id !== cv.id), saved]) });
    write(cv.id, saved);
    return cv.id;
  }

  /* the open CV has another history now */
  function step(open: History) {
    const before = state.open;
    if (!before || open === before) return;
    if (example(before.now.id)) {            // an example never changes, its copy does
      const id = newId(), mine = (cv: Cv): Cv => ({ ...cv, id });
      open = { ...open, now: mine(open.now), past: open.past.map(mine), next: open.next.map(mine) };
    }
    set({ open, notice: state.notice?.undo ? null : state.notice });
    if (open.now !== before.now) keep(open.now, state.saved.find((x) => x.id === open.now.id)?.order ?? first());
  }

  return {
    get: () => state,
    on: (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
    async settled() { for (let now; now !== line;) { now = line; await now; } },
    setLang: (lang) => set({ lang }),
    tell: (notice) => set({ notice }),

    create: (template) => keep(newCv(template), first()),
    add: (cv) => keep({ ...cv, id: newId() }, first()),
    copy(id) {
      const at = state.saved.findIndex((x) => x.id === id), one = state.saved[at], after = state.saved[at + 1];
      if (one) keep(copyCv(one.cv), after ? (one.order + after.order) / 2 : one.order + 1);
    },
    remove(id) {
      const one = state.saved.find((x) => x.id === id);
      if (!one) return;
      set({ saved: state.saved.filter((x) => x !== one), bin: [...state.bin, one] });
      write(id, null);
    },
    bringBack() {
      const one = state.bin.at(-1);
      if (!one) return;
      set({ bin: state.bin.slice(0, -1) });
      keep(one.cv, one.order);
    },
    emptyBin: () => { if (state.bin.length) set({ bin: [] }); },

    openCv(id) {
      if (state.open?.now.id === id) return;
      const cv = state.saved.find((x) => x.id === id)?.cv ?? example(id);
      set({ open: cv ? history.begin(cv) : null });
    },
    closeCv: () => { if (state.open) set({ open: null }); },
    change: (make, tag) => { if (state.open) step(history.change(state.open, make, tag)); },
    amend: (make) => { if (state.open && !example(state.open.now.id)) step(history.amend(state.open, make)); },
    undo: () => { if (state.open) step(history.undo(state.open)); },
    redo: () => { if (state.open) step(history.redo(state.open)); }
  };
}
