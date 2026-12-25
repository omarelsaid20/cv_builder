import { lists, type Kind } from '../lists/index.ts';
import type { Cv, Item, Section } from './types.ts';

/* randomUUID does not exist on http, and phones on the same Wi-Fi open the test page with http */
export const newId = (): string => Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => n.toString(36).padStart(2, '0')).join('');

export function newItem(more: Partial<Item> = {}): Item {
  return { id: newId(), title: ['', ''], second: ['', ''], city: ['', ''], text: [[], []], from: '', to: '', now: false, link: '', phone: '', email: '', level: -1, hidden: false, check: [false, false], ...more };
}

export function newSection(kind: Kind, more: Partial<Section> = {}): Section {
  const line = lists.kinds.find((k) => k.key === kind)!;
  return { id: newId(), kind, name: ['', ''], text: [[], []], hidden: false, side: !!line.side, levels: !!line.levelsOn, items: [], check: [false, false], ...more };
}

export function newCv(template: string): Cv {
  return {
    id: newId(), look: { template, changes: {} },
    me: { photo: '', name: ['', ''], job: ['', ''], email: '', phone: '', city: ['', ''], details: [], check: [false, false] },
    sections: (['about', 'work', 'education', 'skills', 'languages'] as const).map((kind) => newSection(kind))
  };
}

export function copyCv(cv: Cv): Cv {
  const copy = structuredClone(cv);
  for (const x of [copy, ...copy.me.details, ...copy.sections, ...copy.sections.flatMap((s) => s.items)]) x.id = newId();
  return copy;
}
