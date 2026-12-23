"use client";
import { useState } from "react";
import { Check, Dialog, Field, burst } from "@/components/ui";
import { today } from "@/lib/dates";
import { MAX_HABITS, dayAt, dayId, habitStreak, habits, plural, uid } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import type { Habit } from "@/lib/types";

const IDEAS = ["Pray", "Read for 10 minutes", "Walk", "Drink 8 glasses of water", "No sugar", "Sleep by 11pm", "No phone in bed", "Stretch"];

/** Add, rename and remove habits. Up to five, so each one still matters. */
function HabitEditor({ onClose }: { onClose: () => void }) {
  const docs = useStore((s) => s.docs), put = useStore((s) => s.put), remove = useStore((s) => s.remove), list = habits(docs), [name, setName] = useState("");
  const full = list.length >= MAX_HABITS;
  const add = (n: string) => {
    const clean = n.trim().slice(0, 40);
    if (!clean || full || list.some((h) => h.name.toLowerCase() === clean.toLowerCase())) return;
    put({ id: `h-${uid()}`, k: "h", name: clean, o: (list.at(-1)?.o ?? 0) + 1 } as Habit); setName("");
  };
  return (
    <Dialog title="Your daily habits" onClose={onClose}>
      <p className="soft">Up to {MAX_HABITS}. Small and clear works best.</p>
      {list.map((h) => <div className="hb-edit" key={h.id}><Field doc={h.id} name="name" label={<span className="vh">Habit name</span>} maxLength={40} /><button type="button" className="l bad" onClick={() => { const undo = remove(h.id); say(`${h.name} removed`, undo); }}>Remove</button></div>)}
      {!full && <form className="add-h" onSubmit={(e) => { e.preventDefault(); add(name); }}><label htmlFor="h-new" className="vh">New habit</label><input id="h-new" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Type your own" /><button className="b">Add</button></form>}
      {!full && <div><b className="sm">Ideas</b><div className="ideas">{IDEAS.filter((i) => !list.some((h) => h.name.toLowerCase() === i.toLowerCase())).slice(0, 6).map((i) => <button type="button" key={i} onClick={() => add(i)}>+ {i}</button>)}</div></div>}
      {full && <p className="soft sm">That&apos;s five. Remove one to add another.</p>}
      <div className="row"><button type="button" className="b" onClick={onClose}>Done</button></div>
    </Dialog>
  );
}

/** Today's habits, each with its own tick and run of days. */
export function Habits() {
  const docs = useStore((s) => s.docs), patch = useStore((s) => s.patch), list = habits(docs), [edit, setEdit] = useState(false);
  const t = today(), id = dayId(t), done = dayAt(docs, t).hb ?? [];
  const toggle = (h: Habit, el: Element) => {
    const on = done.includes(h.id), hb = on ? done.filter((x) => x !== h.id) : [...done, h.id];
    patch(id, { hb }, { k: "d" });
    if (on) return;
    burst(el);
    const now = useStore.getState().docs, all = list.length > 1 && list.every((x) => hb.includes(x.id)), run = habitStreak(now, h.id);
    say(all ? "Every habit done today" : run > 1 ? `${h.name}: ${run} days in a row` : `${h.name}: done`);
  };
  return (
    <div className="card" id="habits">
      <div className="row sp"><h2>Daily habits</h2>{list.length > 0 && <button type="button" className="l" onClick={() => setEdit(true)}>Edit</button>}</div>
      {list.length ? <>
        <p className="soft">Tick each one when you&apos;ve done it today. {done.filter((x) => list.some((h) => h.id === x)).length} of {list.length} done.</p>
        {list.map((h) => { const on = done.includes(h.id), run = habitStreak(docs, h.id); return (
          <div className="hb" key={h.id}><Check on={on} label={`Done today: ${h.name}`} onClick={(e) => toggle(h, e.currentTarget)} /><span className="g">{h.name}{run > 0 && <><br /><span className="tag">{plural(run, "day")} in a row</span></>}</span></div>); })}
      </> : <><p className="soft">Small things you want to do every day, like praying, reading or a walk. Add up to {MAX_HABITS} and tick them here.</p><button type="button" className="b" onClick={() => setEdit(true)}>Add my habits</button></>}
      {edit && <HabitEditor onClose={() => setEdit(false)} />}
    </div>
  );
}
