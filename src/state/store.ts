/* Keeps the CVs in the browser's own database, on this device only. */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Cv } from '../cv/types.ts';

export type Saved = { id: string; order: number; version: 1; cv: Cv };      // the smallest order stands first
export type Store = {
  kept: boolean;                             // false: gone when the page closes
  all(): Promise<Saved[]>; put(saved: Saved): Promise<void>; remove(id: string): Promise<void>;
  onOther(fn: (id: string) => void): void;   // another window changed this CV
};

interface Tables extends DBSchema { cvs: { key: string; value: Saved } }

const connect = () => openDB<Tables>('cvs', 1, { upgrade: (db) => { db.createObjectStore('cvs', { keyPath: 'id' }); }, blocking: (_now, _next, event) => { (event.target as IDBDatabase).close(); } });

/* If the browser refuses, the CVs stay in memory. */
export async function openStore(): Promise<Store> {
  let db: IDBPDatabase<Tables>;
  try { db = await connect(); } catch { return memoryStore(); }
  /* a phone can cut the connection while the page sleeps, so a failed work is tried once more with a new one */
  const use = async <T>(work: () => Promise<T>): Promise<T> => { try { return await work(); } catch { db = await connect(); return work(); } };
  const channel = 'BroadcastChannel' in globalThis ? new BroadcastChannel('cvs') : undefined;
  return {
    kept: true,
    all: () => use(() => db.getAll('cvs')),
    put: async (saved) => { await use(() => db.put('cvs', saved)); channel?.postMessage(saved.id); },
    remove: async (id) => { await use(() => db.delete('cvs', id)); channel?.postMessage(id); },
    onOther: (fn) => { if (channel) channel.onmessage = (e: MessageEvent<string>) => fn(e.data); }
  };
}

export function memoryStore(): Store {
  const all = new Map<string, Saved>();
  return { kept: false, all: async () => [...all.values()], put: async (saved) => { all.set(saved.id, saved); }, remove: async (id) => { all.delete(id); }, onOther: () => {} };
}
