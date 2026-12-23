"use client";
import { useState } from "react";
import { CardHead, Check, Dialog } from "@/components/ui";
import { HOW_OFTEN, often } from "@/lib/constants";
import { at, show, thisWeek } from "@/lib/dates";
import { uid } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Project, Task } from "@/lib/types";
import { removeItem, toggleTask } from "../actions";

const Often = ({ id, value, onChange }: { id: string; value: number; onChange: (n: number) => void }) =>
  <select id={id} value={value} onChange={(e) => onChange(+e.target.value)}>{HOW_OFTEN.map(([n, text]) => <option key={n} value={n}>{text}</option>)}</select>;

function EditStep({ p, task, onClose }: { p: Project; task: Task; onClose: () => void }) {
  const [t, setT] = useState(task), patch = useStore((s) => s.patch), set = (c: Partial<Task>) => setT({ ...t, ...c });
  const save = (e: React.FormEvent) => { e.preventDefault(); patch(p.id, { tasks: p.tasks.map((x) => (x.id === t.id ? { ...x, ...t, t: t.t.trim() || x.t } : x)) }); onClose(); };
  const drop = () => { removeItem(p, "tasks", t.id); onClose(); };
  return (
    <Dialog title="Edit step" onClose={onClose}><form className="stack" onSubmit={save}>
      <label htmlFor="e-t">Step<input id="e-t" required value={t.t} onChange={(e) => set({ t: e.target.value })} /></label>
      <label htmlFor="e-n">How often<Often id="e-n" value={t.n} onChange={(n) => set({ n })} /></label>
      {!t.n && <label htmlFor="e-d">Do it by (optional)<input id="e-d" type="date" min="2027-01-01" max="2027-12-31" value={t.due ?? ""} onChange={(e) => set({ due: e.target.value })} /></label>}
      <div className="row"><button className="b">Save</button><button type="button" className="b q" onClick={onClose}>Cancel</button><button type="button" className="l bad" onClick={drop}>Remove step</button></div></form></Dialog>
  );
}

/** The small, repeating actions that move the goal. Weekly ones show up on Today to tick. */
export function Steps({ p }: { p: Project }) {
  const [edit, setEdit] = useState<string | null>(null), task = p.tasks.find((t) => t.id === edit);
  const [t, setT] = useState(""), [n, setN] = useState(1), patch = useStore((x) => x.patch);
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!t.trim()) return; patch(p.id, { tasks: [...p.tasks, { id: uid(), t: t.trim(), s: "", n }] }); setT(""); };
  return (
    <div className="card">
      <CardHead icon="steps" tone="green" title="Every week, I will" sub="Small and clear. These show on your Today page to tick." />
      {p.tasks.map((x) => (
        <div className="li" key={x.id}>
          {!x.n && <Check on={!!x.done} label={`Done: ${x.t}`} onClick={() => toggleTask(p, x.id, thisWeek())} />}
          <button type="button" className="g step" onClick={() => setEdit(x.id)}><span className={x.done ? "done" : undefined}>{x.t}</span><span className="tag">{x.n ? often(x.n) : x.due ? `One-off, by ${show(at(x.due))}` : "One-off"}</span></button>
        </div>))}
      <form className="add-s" onSubmit={add}>
        <label htmlFor="a-t" className="vh">New step</label><input id="a-t" value={t} onChange={(e) => setT(e.target.value)} placeholder={p.tasks.length ? "Add another step" : "e.g. Call five shops"} maxLength={80} />
        <label htmlFor="a-n" className="vh">How often</label><Often id="a-n" value={n} onChange={setN} />
        <button className="b">Add</button>
      </form>
      {task && <EditStep key={task.id} p={p} task={task} onClose={() => setEdit(null)} />}
    </div>
  );
}
