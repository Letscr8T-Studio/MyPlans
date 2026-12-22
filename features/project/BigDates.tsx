"use client";
import { useState } from "react";
import { Check } from "@/components/ui";
import { at, show } from "@/lib/dates";
import { uid } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { removeItem, toggleDate } from "../actions";

export function BigDates({ p }: { p: Project }) {
  const [t, setT] = useState(""), [d, setD] = useState(""), patch = useStore((s) => s.patch);
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!t.trim() || !d) return; patch(p.id, { ms: [...p.ms, { id: uid(), t: t.trim(), d }] }); setT(""); setD(""); };
  return (
    <div><h2>Big dates</h2><p className="soft">Each one is ringed on your year.</p>
      {[...p.ms].sort((a, b) => ((a.d || "z") < (b.d || "z") ? -1 : 1)).map((m) => (
        <div className="li" key={m.id}><Check on={!!m.done} label={`Done: ${m.t}`} onClick={() => toggleDate(p, m.id)} /><time>{m.d && show(at(m.d))}</time><span className={`g${m.done ? " done" : ""}`}>{m.t}</span><button type="button" className="x" aria-label={`Remove ${m.t}`} onClick={() => removeItem(p, "ms", m.id)}>&times;</button></div>))}
      <form className="add m" onSubmit={add}><label htmlFor="m-t">New big date<input id="m-t" required value={t} onChange={(e) => setT(e.target.value)} placeholder="First ten customers" /></label><label htmlFor="m-d">Date<input id="m-d" type="date" required min="2026-12-01" max="2028-01-02" value={d} onChange={(e) => setD(e.target.value)} /></label><button className="b">Add</button></form></div>
  );
}
