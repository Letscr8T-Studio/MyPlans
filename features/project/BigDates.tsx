"use client";
import { useState } from "react";
import { CardHead, Check } from "@/components/ui";
import { at, show } from "@/lib/dates";
import { uid } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { removeItem, toggleDate } from "../actions";

export function BigDates({ p }: { p: Project }) {
  const [t, setT] = useState(""), [d, setD] = useState(""), patch = useStore((s) => s.patch);
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!t.trim() || !d) return; patch(p.id, { ms: [...p.ms, { id: uid(), t: t.trim(), d }] }); setT(""); setD(""); };
  return (
    <div className="card">
      <CardHead icon="star" tone="violet" title="Big dates" sub="Optional. A launch, an exam, a wedding. Each is ringed on your year." />
      {[...p.ms].sort((a, b) => ((a.d || "z") < (b.d || "z") ? -1 : 1)).map((m) => (
        <div className="li" key={m.id}><Check on={!!m.done} label={`Done: ${m.t}`} onClick={() => toggleDate(p, m.id)} /><time>{m.d && show(at(m.d))}</time><span className={`g${m.done ? " done" : ""}`}>{m.t}</span><button type="button" className="x" aria-label={`Remove ${m.t}`} onClick={() => removeItem(p, "ms", m.id)}>&times;</button></div>))}
      <form className="add-s" onSubmit={add}>
        <label htmlFor="m-t" className="vh">What happens</label><input id="m-t" required value={t} onChange={(e) => setT(e.target.value)} placeholder="e.g. Shop opens" maxLength={80} />
        <label htmlFor="m-d" className="vh">Date</label><input id="m-d" type="date" required min="2027-01-01" max="2027-12-31" value={d} onChange={(e) => setD(e.target.value)} />
        <button className="b">Add</button>
      </form>
    </div>
  );
}
