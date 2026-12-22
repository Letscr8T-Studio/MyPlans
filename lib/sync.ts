import type { SupabaseClient } from "@supabase/supabase-js";
import { adopt } from "./merge";
import { forgetDevice, readDevice, useStore } from "./store";
import type { Doc } from "./types";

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

/** After signing in: open the account's copy, then add anything planned on this device first. */
export async function enter(db: SupabaseClient, owner: string) {
  const device = readDevice("local").docs, s = useStore.getState();
  if (s.owner !== owner || !s.ready) s.open(owner);
  if (Object.keys(device).length) {
    try { await pull(db, owner); } catch { useStore.getState().setSave("waiting"); return; }  // try again when back online
    if (useStore.getState().owner !== owner) return;
    useStore.getState().put(...adopt(useStore.getState().docs, device));
    forgetDevice("local");
  }
  await sync(db);
}

export function leave(owner: string) {
  forgetDevice(owner);
  delete since[owner];
  useStore.getState().open("local");
  useStore.getState().setSave("device");
}
