"use client";
import { useState } from "react";
import { Check, Dialog } from "@/components/ui";
import { AREAS, HOW_OFTEN, often } from "@/lib/constants";
import { at, show, thisWeek } from "@/lib/dates";
import { uid } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Project, Task } from "@/lib/types";
import { removeItem, toggleTask } from "../actions";

const Often = ({ id, value, onChange }: { id: string; value: number; onChange: (n: number) => void }) =>
  <select id={id} value={value} onChange={(e) => onChange(+e.target.value)}>{HOW_OFTEN.map(([n, text]) => <option key={n} value={n}>{text}</option>)}</select>;

function EditTask({ p, task, onClose }: { p: Project; task: Task; onClose: () => void }) {
  const [t, setT] = useState(task), patch = useStore((s) => s.patch), set = (c: Partial<Task>) => setT({ ...t, ...c });
  const save = (e: React.FormEvent) => { e.preventDefault(); patch(p.id, { tasks: p.tasks.map((x) => (x.id === t.id ? { ...x, ...t, t: t.t.trim() || x.t } : x)) }); onClose(); };
  return (
    <Dialog title="Edit step" onClose={onClose}><form className="stack" onSubmit={save}>
      <label htmlFor="e-t">Step<input id="e-t" required value={t.t} onChange={(e) => set({ t: e.target.value })} /></label>
      <div className="f2"><label htmlFor="e-s">Area<input id="e-s" list="areas" value={t.s} onChange={(e) => set({ s: e.target.value })} /></label><label htmlFor="e-n">How often<Often id="e-n" value={t.n} onChange={(n) => set({ n })} /></label></div>
      <div className="f2"><label htmlFor="e-d">Due date, for one-offs<input id="e-d" type="date" value={t.due ?? ""} onChange={(e) => set({ due: e.target.value })} /></label><label htmlFor="e-w">Who does it<input id="e-w" value={t.who ?? ""} onChange={(e) => set({ who: e.target.value })} /></label></div>
      <div className="row"><button className="b">Save step</button><button type="button" className="b q" onClick={onClose}>Cancel</button></div></form></Dialog>
  );
}

function AddTask({ p, onOneOff }: { p: Project; onOneOff: (t: Task) => void }) {
  const [t, setT] = useState(""), [s, setS] = useState(""), [n, setN] = useState(1), patch = useStore((x) => x.patch);
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!t.trim()) return;
    const task: Task = { id: uid(), t: t.trim(), s: s.trim(), n };
    patch(p.id, { tasks: [...p.tasks, task] }); setT("");
    if (!n) onOneOff(task);
  };
  return <form className="add t gap" onSubmit={add}><label htmlFor="a-t">New step<input id="a-t" required value={t} onChange={(e) => setT(e.target.value)} placeholder="Visit two schools" /></label><label htmlFor="a-s">Area<input id="a-s" list="areas" value={s} onChange={(e) => setS(e.target.value)} placeholder="Sales" /></label><label htmlFor="a-n">How often<Often id="a-n" value={n} onChange={setN} /></label><button className="b">Add</button></form>;
}

export function Work({ p }: { p: Project }) {
  const [edit, setEdit] = useState<string | null>(null), task = p.tasks.find((t) => t.id === edit);
  const rank = (a: string) => { const i = AREAS.indexOf(a); return i < 0 ? 99 : i; };
  const areas = [...new Set(p.tasks.map((t) => t.s || "Other"))].sort((a, b) => rank(a) - rank(b));
  return (
    <div><h2>The work</h2><p className="soft">Weekly steps repeat and get ticked in Week. One-off steps have a date.</p>
      <datalist id="areas">{AREAS.map((a) => <option key={a} value={a} />)}</datalist>
      {areas.map((a) => (
        <div className="grp" key={a}><h3>{a}</h3>{p.tasks.filter((t) => (t.s || "Other") === a).map((t) => (
          <div className="li" key={t.id}><span className={`g${t.done ? " done" : ""}`}>{t.t}<br /><span className="tag">{[t.n ? often(t.n) : t.due ? `Due ${show(at(t.due))}` : "One-off, no date", t.who].filter(Boolean).join(", ")}</span></span>
            {!t.n && <Check on={!!t.done} label={`Done: ${t.t}`} onClick={() => toggleTask(p, t.id, thisWeek())} />}
            <button type="button" className="l sm" onClick={() => setEdit(t.id)}>Edit</button><button type="button" className="x" aria-label={`Remove ${t.t}`} onClick={() => removeItem(p, "tasks", t.id)}>&times;</button></div>))}</div>))}
      <AddTask p={p} onOneOff={(t) => setEdit(t.id)} />
      {task && <EditTask key={task.id} p={p} task={task} onClose={() => setEdit(null)} />}</div>
  );
}
