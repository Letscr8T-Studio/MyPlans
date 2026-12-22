"use client";
import { useState } from "react";
import { DAY, JAN1, YEAR, at, show, today } from "@/lib/dates";
import { FEEL } from "@/lib/constants";
import { dayAt, projects } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { DayDialog } from "@/features/DayDialog";

export function YearGrid() {
  const docs = useStore((s) => s.docs), [open, setOpen] = useState<number | null>(null);
  const now = today(), before = now < JAN1, big: Record<number, string[]> = {};
  projects(docs).forEach((p) => p.ms.forEach((m) => { if (m.d && !m.done) (big[at(m.d)] ??= []).push(m.t); }));
  const cell = (t: number) => {
    const f = dayAt(docs, t).feel, mood = f != null ? FEEL[f] : null, cls = t === now ? "n" : big[t] ? "w" : undefined;
    const label = [show(t), mood?.name, big[t]?.join(", ")].filter(Boolean).join(", ");
    return t <= now || mood
      ? <button key={t} type="button" className={cls} title={label} aria-label={label} style={mood ? { background: mood.color } : undefined} onClick={() => setOpen(t)} />
      : <i key={t} className={cls} title={label} />;
  };
  return (
    <>
      <div className="px">
        {Array.from({ length: before ? 13 : 12 }, (_, i) => before ? i - 1 : i).map((m) => {
          const first = Date.UTC(YEAR, m, 1), days = new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate();
          return <div key={m} style={m < 0 ? { marginBottom: 8 } : undefined}><span>{m < 0 ? "Now" : show(first, { month: "short" }).slice(0, 3)}</span>{Array.from({ length: days }, (_, d) => cell(first + d * DAY))}</div>;
        })}
      </div>
      <div className="lg">{FEEL.map((f) => <span key={f.name}><i style={{ background: f.color }} />{f.name}</span>)}<span><i className="ring" />Big date</span></div>
      {open != null && <DayDialog day={open} onClose={() => setOpen(null)} />}
    </>
  );
}
