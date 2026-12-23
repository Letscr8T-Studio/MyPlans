import type { SupabaseClient } from "@supabase/supabase-js";
import { create } from "zustand";
import { adopt } from "./merge";
import { hasRealPlan } from "./plan";
import { forgetDevice, readDevice, useStore } from "./store";
import type { Doc, Docs } from "./types";

const PAGE = 500;
const since: Record<string, string> = {};
let busy = false, timer: ReturnType<typeof setTimeout> | undefined;

async function pull(db: SupabaseClient, owner: string) {
  const list: Doc[] = [];
  let latest = since[owner];
  for (let from = 0; ; from += PAGE) {
    let q = db.from("plan_docs").select("data,synced_at").order("synced_at").order("id").range(from, from + PAGE - 1);
    // Look back a little, so a save that was still finishing is not missed.
    if (since[owner]) q = q.gte("synced_at", new Date(Date.parse(since[owner]) - 15000).toISOString());
    const { data, error } = await q;
    if (error) throw error;
    list.push(...data.map((r) => r.data as Doc));
    if (data.length) latest = data[data.length - 1].synced_at;
    if (data.length < PAGE) break;
  }
  if (useStore.getState().owner !== owner) return;
  useStore.getState().merge(list);
  if (latest) since[owner] = latest;
}

async function push(db: SupabaseClient, owner: string) {
  while (useStore.getState().owner === owner && useStore.getState().dirty.length) {
    const { dirty, docs, clean } = useStore.getState();
    const ids = dirty.slice(0, 100), batch = ids.map((id) => docs[id]).filter(Boolean);
    const { error } = await db.rpc("save_docs", { docs: batch });
    if (error) throw error;
    if (useStore.getState().owner !== owner) return;
    clean(ids, Object.fromEntries(batch.map((d) => [d.id, d.u!])));
  }
}

/** Bring changes down, then send ours up. Safe to call at any time. */
export async function sync(db: SupabaseClient, withPull = true) {
  const { owner, setSave } = useStore.getState();
  if (owner === "local" || busy) return;
  busy = true;
  if (useStore.getState().dirty.length) setSave("saving");
  try {
    if (withPull || !since[owner]) await pull(db, owner);
    await push(db, owner);
    setSave("saved");
  } catch { setSave("waiting"); }
  busy = false;
  if (useStore.getState().save === "saved" && useStore.getState().dirty.length) syncSoon(db);
}
export function syncSoon(db: SupabaseClient) { clearTimeout(timer); timer = setTimeout(() => void sync(db, false), 900); }

/** Both this phone and the account have a plan, and the person must choose one. */
export interface Choice { owner: string; device: Docs; account: Docs }
export const useChoice = create<{ choice: Choice | null; open: boolean }>()(() => ({ choice: null, open: false }));

/**
 * After signing in: open the account's copy, then bring in what was planned on this phone first.
 * If the account is empty, the phone's plan moves in whole. If both have a plan, the person chooses.
 * Until the account has been read, the phone's plan stays open, so nothing ever disappears.
 */
let entering: Promise<void> | null = null;
/** Sign-in and app start can both ask at once. Run one at a time, or the second would see the moved plan twice. */
export function enter(db: SupabaseClient, owner: string) {
  return (entering ??= move(db, owner).finally(() => { entering = null; }));
}
async function move(db: SupabaseClient, owner: string) {
  const s = useStore.getState();
  if (!Object.keys(readDevice("local").docs).length) {
    if (s.owner !== owner || !s.ready) s.open(owner);
    return sync(db);
  }
  if (s.owner !== owner || !s.ready) s.open(owner);
  try { await pull(db, owner); } catch {
    // Offline or the account is unreachable: go back to the phone's plan and try again later.
    useStore.getState().open("local"); useStore.getState().setSave("waiting"); return;
  }
  if (useStore.getState().owner !== owner) return;
  const device = readDevice("local").docs, account = useStore.getState().docs;
  if (hasRealPlan(device) && hasRealPlan(account)) {
    useStore.getState().open("local"); useStore.getState().setSave("choose");
    const was = useChoice.getState();
    useChoice.setState({ choice: { owner, device, account }, open: was.choice?.owner === owner ? was.open : true });
    return;
  }
  useStore.getState().put(...adopt(account, device));
  forgetDevice("local");
  await sync(db);
}

/** Keep one plan and delete the other. "device" replaces the account's plan with this phone's. */
export async function choose(db: SupabaseClient, keep: "device" | "account") {
  const c = useChoice.getState().choice;
  if (!c) return;
  const device = readDevice("local").docs; // read again: they may have changed it while deciding
  useStore.getState().open(c.owner);
  if (keep === "device") useStore.getState().replaceAll(Object.values(device).filter((d) => !d.del));
  forgetDevice("local");
  useChoice.setState({ choice: null, open: false });
  await sync(db);
}

export function leave(owner: string) {
  forgetDevice(owner);
  delete since[owner];
  useStore.getState().open("local");
  useStore.getState().setSave("device");
}
