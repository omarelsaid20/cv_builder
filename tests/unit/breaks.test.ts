import { expect, test } from 'vitest';
import { cuts, place, type Piece } from '../../src/page/breaks.ts';

const rows = (n: number, more: Record<number, Partial<Piece>> = {}, gap = 0): Piece[] => Array.from({ length: n }, (_, k) => ({ top: k * (100 + gap), bottom: k * (100 + gap) + 100, ...more[k] }));

test('fills page after page', () => expect(place(rows(10), 300)).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2, 3]));

test('a title goes with what follows', () => expect(place(rows(6, { 2: { tied: true } }), 300)).toEqual([0, 0, 1, 1, 1, 2]));

test('the last two bullets stay together', () => expect(place(rows(5, { 4: { glue: true } }), 400)).toEqual([0, 0, 0, 1, 1]));

test('a page takes 2 pixels more, not 3', () => {
  expect(place([{ top: 0, bottom: 150 }, { top: 150, bottom: 302 }], 300)).toEqual([0, 0]);
  expect(place([{ top: 0, bottom: 150 }, { top: 150, bottom: 303 }], 300)).toEqual([0, 1]);
});

test('something too tall does not stop the rest', () => expect(place([{ top: 0, bottom: 900 }, { top: 900, bottom: 1000 }], 300)).toEqual([0, 1]));

test('windows', () => {
  expect(cuts(rows(4, {}, 10), 210)).toEqual([{ top: 0, high: 210, up: 6, down: 5 }, { top: 220, high: 210, up: 5, down: 6 }]);
  expect(cuts([], 300)).toEqual([{ top: 0, high: 0, up: 6, down: 6 }]);
});
