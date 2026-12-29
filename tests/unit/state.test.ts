import { expect, test } from 'vitest';
import { EXAMPLES } from '../../src/cv/examples.ts';
import { newCv, newItem } from '../../src/cv/make.ts';
import { tidy } from '../../src/cv/rules.ts';
import type { Cv } from '../../src/cv/types.ts';
import { createApp } from '../../src/state/app.ts';
import { amend, begin, change, redo, undo } from '../../src/state/history.ts';
import { memoryStore, type Store } from '../../src/state/store.ts';
import { E1, named } from '../help/cvs.ts';

const name = (v: string) => (cv: Cv): Cv => ({ ...cv, me: { ...cv.me, name: [cv.me.name[0], v] } });
const good = (): Store => ({ ...memoryStore(), kept: true });

test('typing in one field is one step, and Undo gives back exactly the same CV', () => {
  let h = begin(E1);
  for (const v of ['M', 'Ma', 'Mar']) h = change(h, name(v), 'name');
  expect(h.past.length).toBe(1);
  expect(undo(h).now).toBe(E1);
  expect(redo(undo(h)).now).toBe(h.now);
});

test('80 steps', () => {
  let h = begin(E1);
  for (let n = 0; n < 100; n++) h = change(h, name('n' + n));
  expect(h.past.length).toBe(80);
});

test('a step that changed nothing after all goes away', () => {
  const cv = newCv('clear');
  const h = amend(change(begin(cv), (c) => ({ ...c, sections: c.sections.map((s) => (s.kind === 'work' ? { ...s, items: [newItem()] } : s)) })), tidy);
  expect(h.now).toEqual(cv);
  expect(h.past).toEqual([]);
});

test('Undo and Redo draw the open fields again, typing does not', () => {
  const h = change(begin(E1), name('M'), 'name'), back = undo(h), again = redo(back);
  expect(h.turn).toBe(begin(E1).turn);
  expect(new Set([h.turn, back.turn, again.turn]).size).toBe(3);
  expect(undo(begin(E1)).turn).toBe(begin(E1).turn);
});

test('an example never changes: the first change makes a copy', async () => {
  const a = await createApp(good(), 1);
  a.openCv('example-1'); a.change(name('Sara'));
  const { saved, open } = a.get();
  expect(EXAMPLES[0].me.name[1]).toBe('Mariam Hassan');
  expect(saved.map((s) => s.cv.me.name[1])).toEqual(['Sara']);
  expect(open!.now.id).toBe(saved[0].id);
  expect(open!.now.sections[0].id).toBe(EXAMPLES[0].sections[0].id);      // so the open form stays open
  a.undo();
  expect(a.get().open!.now).toEqual({ ...EXAMPLES[0], id: saved[0].id });      // still the copy
  expect(a.get().saved.map((s) => s.cv.me.name[1])).toEqual(['Mariam Hassan']);
});

test('a new CV first, a copy after its original, a deleted one back in its place', async () => {
  const s = good(), a = await createApp(s, 1), ids = () => a.get().saved.map((x) => x.id), [A, B, C] = ['A', 'B', 'C'].map((n) => a.add(named('', n)));
  expect(ids()).toEqual([C, B, A]);
  a.copy(B);
  const four = ids();
  expect([four[0], four[1], four[3]]).toEqual([C, B, A]);
  a.remove(B); await a.settled();
  expect((await s.all()).map((x) => x.id)).not.toContain(B);
  a.bringBack();
  expect(ids()).toEqual(four);
  a.remove(B); a.emptyBin(); a.bringBack();
  expect(ids()).not.toContain(B);
});

test('the last of many fast changes is what is kept', async () => {
  const s = good();
  let n = 0;
  const a = await createApp({ ...s, put: async (x) => { await new Promise((r) => setTimeout(r, n++ ? 0 : 50)); await s.put(x); } }, 1);      // the first write is the slowest
  a.openCv(a.create('clear'));
  for (const v of ['1', '2', '3', '4', '5']) a.change(name(v), 'name');
  await a.settled();
  expect((await s.all())[0].cv.me.name[1]).toBe('5');
});

test('a write that fails is said, until the same CV could be written', async () => {
  let full = true;
  const s = good(), a = await createApp({ ...s, put: (x) => (full ? Promise.reject(new Error('full')) : s.put(x)) }, 1), id = a.create('clear');
  await a.settled();
  expect(a.get().kept).toBe(false);
  full = false;
  a.create('clear'); await a.settled();
  expect(a.get().kept).toBe(false);
  a.openCv(id); a.change(name('Sara')); await a.settled();
  expect(a.get().kept).toBe(true);
});

/* two windows with one database */
function twoWindows(): [Store, Store] {
  const base = good(), hear: ((id: string) => void)[] = [];
  return [0, 1].map((n) => ({
    ...base, onOther: (fn: (id: string) => void) => { hear[n] = fn; },
    put: async (x: Parameters<Store['put']>[0]) => { await base.put(x); hear[1 - n]?.(x.id); }, remove: async (id: string) => { await base.remove(id); hear[1 - n]?.(id); }
  })) as [Store, Store];
}

test('a change in another window is one step here, and a CV deleted there stays open here', async () => {
  const [one, two] = twoWindows(), a = await createApp(one, 1), id = a.add(named('', 'A'));
  await a.settled();
  const b = await createApp(two, 1);
  b.openCv(id); a.openCv(id);
  a.change(name('Sara')); await a.settled(); await b.settled();
  expect(b.get().open!.now.me.name[1]).toBe('Sara');
  expect([b.get().open!.past.length, b.get().open!.turn]).toEqual([1, 1]);
  a.remove(id); await a.settled(); await b.settled();
  expect(b.get().saved).toEqual([]);
  expect(b.get().open!.now.me.name[1]).toBe('Sara');
  b.change(name('Sara Adel')); await b.settled(); await a.settled();
  expect(a.get().saved.map((x) => x.cv.me.name[1])).toEqual(['Sara Adel']);
});

test('a message about a deleted part goes away with the next change, so that its Undo never takes back something else', async () => {
  const a = await createApp(good(), 1);
  a.openCv(a.create('clear')); a.change((cv) => ({ ...cv, sections: cv.sections.slice(1) })); a.tell({ text: 'gone', undo: true });
  expect(a.get().notice).toEqual({ text: 'gone', undo: true });
  a.change(name('S'));
  expect(a.get().notice).toBeNull();
});
