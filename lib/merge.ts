import type { Doc, Docs } from "./types";

const filled = (d: object) => Object.fromEntries(Object.entries(d).filter(([, v]) => v !== "" && v != null));

/**
 * Someone planned on this device before signing in. Bring that work into their account:
 * new things are added, and where both have the same page (a day, the vision),
 * what the account already says wins and the device fills the gaps.
 */
export function adopt(account: Docs, device: Docs, now = Date.now()): Doc[] {
  return Object.values(device).filter((d) => !d.del).map((d) => {
    const mine = account[d.id];
    return { ...d, ...(mine && !mine.del ? filled(mine) : {}), del: 0, u: Math.max(now, (mine?.u ?? 0) + 1) } as Doc;
  });
}
