"use client";
import { useState } from "react";
import { Dialog } from "@/components/ui";
import { PLATFORMS } from "@/lib/constants";
import { DAY, YEAR, iso, show } from "@/lib/dates";
import { plural, posts, uid } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import type { Post } from "@/lib/types";

export function PostingDays({ month, platform, onClose }: { month: number; platform: string; onClose: () => void }) {
  const [pf, setPf] = useState(platform), [days, setDays] = useState<number[]>([]), [error, setError] = useState("");
  const go = () => {
    if (!pf.trim() || !days.length) return setError(pf.trim() ? "Pick at least one day." : "Name a platform.");
    const { docs, put, remove } = useStore.getState(), have = posts(docs), first = Date.UTC(YEAR, month, 1), n = new Date(Date.UTC(YEAR, month + 1, 0)).getUTCDate();
    const slots: Post[] = Array.from({ length: n }, (_, i) => first + i * DAY).filter((t) => days.includes((new Date(t).getUTCDay() + 6) % 7) && !have.some((p) => p.d === iso(t) && p.pf === pf.trim()))
      .map((t) => ({ id: `c-${uid()}`, k: "c", t: "", pf: pf.trim(), pl: "", d: iso(t), st: 0 }));
    if (slots.length) put(...slots);
    onClose(); say(slots.length ? `${plural(slots.length, "slot")} added` : "Those days already have slots", slots.length ? () => slots.forEach((p) => remove(p.id)) : undefined);
  };
  return (
    <Dialog title="Set posting days" onClose={onClose}><p className="soft">Pick one platform and its days. Empty slots appear in {show(Date.UTC(YEAR, month, 1), { month: "long" })}, ready for ideas.</p>
      <label htmlFor="h-f">Platform<input id="h-f" list="plats2" value={pf} onChange={(e) => setPf(e.target.value)} placeholder="LinkedIn" /></label><datalist id="plats2">{PLATFORMS.map((p) => <option key={p} value={p} />)}</datalist>
      <div><b className="sm">Days</b><div className="seg">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => <button type="button" key={d} aria-pressed={days.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])}>{d}</button>)}</div></div>
      <p className="late" role="alert">{error}</p><div className="row"><button type="button" className="b" onClick={go}>Add the slots</button><button type="button" className="b q" onClick={onClose}>Cancel</button></div></Dialog>
  );
}
