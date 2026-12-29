/* Where the person is. A place is kept in history.state, never in the address, so the Back button of the phone works like ours, and a reload opens the same place. */
import { useSyncExternalStore } from 'react';
import type { Part } from '../cv/types.ts';

export type Tab = 'content' | 'design' | 'preview';
export type Place = {
  screen: 'home' | 'pick' | 'edit';
  cv?: string; from?: string;                // from: the example that this copy was made of
  tab?: Tab; open?: Part;
  lit?: Part;                                // blue in Preview
  sheet?: 'add' | 'download';
};
type Step = { place: Place; deep: number };  // deep: how many steps from the list, which is always the first

function read(): Step {
  const step = history.state as Partial<Step> | null;
  return step?.place && typeof step.deep === 'number' ? { place: step.place, deep: step.deep } : { place: { screen: 'home' }, deep: 0 };
}

let now = read(), leaving = 0;
const listeners = new Set<() => void>();

function show(step: Step) { now = step; for (const fn of listeners) fn(); }

addEventListener('popstate', () => {
  const next = read(), { cv, from } = now.place;
  leaving = 0;
  /* the steps before the first change still name the example, not the copy */
  if (from && next.place.cv === from) { next.place = { ...next.place, cv, from }; history.replaceState(next, ''); }
  show(next);
});

/* A browser remembers 50 steps and forgets the first ones. The list is the first of ours, so before that a new place takes the place of the last one. A window over a place still gets its step, because Back closes it. */
const MOST = 40;

/* Back needs a moment. A second tap in that time does not go back twice. */
function leave(steps: number) {
  if (performance.now() - leaving < 500 && leaving) return;
  leaving = performance.now();
  history.go(-steps);
}

const moves = {
  /* adds a step for Back. The list is the first step, so going there is going back */
  go(place: Place) {
    if (place.screen === 'home' && now.deep) return leave(now.deep);
    if (now.deep >= (place.sheet ? MOST + 5 : MOST)) return moves.swap(place);
    const step = { place, deep: now.deep + 1 };
    history.pushState(step, '');
    show(step);
  },
  /* the same step, another place */
  swap(place: Place) {
    const step = { place, deep: now.deep };
    history.replaceState(step, '');
    show(step);
  },
  back() {
    if (now.deep) leave(1);
    else moves.swap({ screen: 'home' });
  }
};

const listen = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const get = () => now.place;

export function usePlace(): { place: Place; go(place: Place): void; swap(place: Place): void; back(): void } {
  return { place: useSyncExternalStore(listen, get), ...moves };
}
