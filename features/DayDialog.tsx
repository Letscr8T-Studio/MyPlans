"use client";
import { Dialog, Face } from "@/components/ui";
import { FEEL } from "@/lib/constants";
import { show } from "@/lib/dates";
import { dayAt } from "@/lib/plan";
import { useStore } from "@/lib/store";

export function DayDialog({ day, onClose }: { day: number; onClose: () => void }) {
  const docs = useStore((s) => s.docs), d = dayAt(docs, day);
  const things = [[d.t0, d.x0], [d.t1, d.x1], [d.t2, d.x2]] as const;
  return (
    <Dialog title={show(day, { weekday: "long", day: "numeric", month: "long" })} onClose={onClose}>
      {d.feel != null ? <div className="row"><span className="one"><Face feel={d.feel} /></span><b>{FEEL[d.feel].name}</b></div> : <p>You didn&apos;t check in on this day.</p>}
      {d.good && <p className="mem">{d.good}</p>}
      {things.map(([text, done], i) => text && <div key={i} className="li"><span className={`g${done ? " done" : ""}`}>{text}</span></div>)}
      <button type="button" className="b" onClick={onClose}>Close</button>
    </Dialog>
  );
}
