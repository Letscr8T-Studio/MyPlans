import { create } from "zustand";
import type { Doc, Docs } from "./types";

/** "local" is this device before anyone signs in. After that it is the person's account id. */
export type SaveState = "device" | "saving" | "saved" | "waiting" | "signedout" | "failed" | "choose";
interface Store {
  docs: Docs; dirty: string[]; owner: string; ready: boolean; save: SaveState;
  open: (owner: string) => void;
  put: (...docs: Doc[]) => void;
  patch: (id: string, change: object, base?: object) => void;
  remove: (id: string) => () => void;
  merge: (incoming: Doc[]) => void;
  replaceAll: (docs: Doc[]) => () => void;
  clean: (ids: string[], sent: Record<string, number>) => void;
  setSave: (s: SaveState) => void;
}

const key = (owner: string) => `myplans:${owner}`;
export const readDevice = (owner: string): { docs: Docs; dirty: string[] } => {
  try { const v = JSON.parse(localStorage.getItem(key(owner)) || "null"); return v?.docs ? v : { docs: {}, dirty: [] }; } catch { return { docs: {}, dirty: [] }; }
};
export const forgetDevice = (owner: string) => { try { localStorage.removeItem(key(owner)); } catch { /* storage is off */ } };
export const lastOwner = () => { try { return localStorage.getItem("myplans:last") || "local"; } catch { return "local"; } };

/** A change must always look newer than the copy it replaces, even if the clock is behind. */
const stamp = (old?: Doc) => Math.max(Date.now(), (old?.u ?? 0) + 1);

export const useStore = create<Store>()((set, get) => {
  const keep = (docs: Docs, dirty: string[]) => {
    let ok = true;
    try { localStorage.setItem(key(get().owner), JSON.stringify({ docs, dirty })); } catch { ok = false; }
    set({ docs, dirty });
    if (!ok) set({ save: "failed" });
  };
  const write = (list: Doc[]) => {
    const docs = { ...get().docs };
    for (const d of list) docs[d.id] = { ...d, u: stamp(docs[d.id]) } as Doc;
    keep(docs, [...new Set([...get().dirty, ...list.map((d) => d.id)])]);
  };
  return {
    docs: {}, dirty: [], owner: "local", ready: false, save: "device",
    open: (owner) => {
      const { docs, dirty } = readDevice(owner);
      // Deleted things keep their text for a day so "Undo" works. After that only the marker stays.
      const old = Object.values(docs).filter((d) => d.del && (d.u ?? 0) < Date.now() - 864e5 && Object.keys(d).length > 4);
      for (const d of old) docs[d.id] = { id: d.id, k: d.k, del: 1, u: (d.u ?? 0) + 1 } as Doc;
      try { localStorage.setItem("myplans:last", owner); } catch { /* storage is off */ }
      set({ owner, docs, dirty: [...new Set([...dirty, ...old.map((d) => d.id)])], ready: true });
    },
    put: (...docs) => write(docs),
    patch: (id, change, base) => write([{ ...(get().docs[id] ?? { id, ...base }), ...change } as Doc]),
    remove: (id) => {
      const d = get().docs[id];
      write([{ ...d, del: 1 } as Doc]);
      return () => write([{ ...d, del: 0 } as Doc]);
    },
    merge: (incoming) => {
      const docs = { ...get().docs };
      const newer = incoming.filter((d) => !docs[d.id] || (d.u ?? 0) > (docs[d.id].u ?? 0));
      if (!newer.length) return;
      for (const d of newer) docs[d.id] = d;
      keep(docs, get().dirty.filter((id) => !newer.some((d) => d.id === id)));
    },
    replaceAll: (list) => {
      const before = Object.values(get().docs);
      const swap = (next: Doc[]) => {
        const ids = new Set(next.map((d) => d.id));
        write([...Object.values(get().docs).filter((d) => !ids.has(d.id)).map((d) => ({ ...d, del: 1 }) as Doc), ...next]);
      };
      swap(list.map((d) => ({ ...d, del: 0 }) as Doc));
      return () => swap(before);
    },
    clean: (ids, sent) => {
      const { docs, dirty } = get();
      keep(docs, dirty.filter((id) => !ids.includes(id) || docs[id]?.u !== sent[id]));
    },
    setSave: (save) => { if (get().save !== save) set({ save }); },
  };
});

interface Toast { text: string; undo?: () => void; n: number }
export const useToast = create<{ toast: Toast | null; say: (text: string, undo?: () => void) => void; hide: () => void }>()((set) => ({
  toast: null,
  say: (text, undo) => set({ toast: { text, undo, n: Date.now() } }),
  hide: () => set({ toast: null }),
}));
export const say = (text: string, undo?: () => void) => useToast.getState().say(text, undo);
