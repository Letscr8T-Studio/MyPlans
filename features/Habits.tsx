"use client";
import { useState } from "react";
import { CardHead, Check, Dialog, Field, Hero, burst } from "@/components/ui";
import { DAY, JAN1, YEAR, show, today } from "@/lib/dates";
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
export function Habits({ title = "Daily habits" }: { title?: string }) {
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
      <CardHead icon="habit" tone="green" title={title} sub={list.length ? `${done.filter((x) => list.some((h) => h.id === x)).length} of ${list.length} done today${t < JAN1 ? ". Practice: counting starts 1 January" : ""}` : undefined} action={list.length > 0 && <button type="button" className="l sm" onClick={() => setEdit(true)}>Edit</button>} />
      {list.length ? <>
        {list.map((h) => { const on = done.includes(h.id), run = habitStreak(docs, h.id); return (
          <div className="hb" key={h.id}><Check on={on} label={`Done today: ${h.name}`} onClick={(e) => toggle(h, e.currentTarget)} /><span className="g">{h.name}{run > 0 && <><br /><span className="tag">{plural(run, "day")} in a row</span></>}</span></div>); })}
      </> : <><p className="soft gap">Small things you want to do every day, like praying, reading or a walk. Add up to {MAX_HABITS} and tick them here.</p><button type="button" className="b" onClick={() => setEdit(true)}>Add my habits</button></>}
      {edit && <HabitEditor onClose={() => setEdit(false)} />}
    </div>
  );
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** One calendar month for each habit, so people can see their own pattern. Arrows go back through earlier months. */
function Record() {
  const docs = useStore((s) => s.docs), list = habits(docs), t = today(), now = new Date(t);
  const thisMonth = now.getUTCFullYear() * 12 + now.getUTCMonth();
  // The first month worth showing: the earliest day anything was ticked, or this month.
  const earliest = Object.values(docs).reduce((m, d) => {
    if (d.k !== "d" || d.del || !(d as { hb?: string[] }).hb?.length) return m;
    const x = new Date(d.id.slice(1)); return Math.min(m, x.getUTCFullYear() * 12 + x.getUTCMonth());
  }, thisMonth);
  // The year, and so the calendar, starts on 1 January 2027.
  const jan = YEAR * 12, first = Math.max(earliest, jan), last = Math.max(thisMonth, jan);
  const [month, setMonth] = useState(last);
  if (!list.length) return null;
  const y = Math.floor(month / 12), m = month % 12, start = Date.UTC(y, m, 1), len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const days = Array.from({ length: len }, (_, i) => start + i * DAY), lead = (new Date(start).getUTCDay() + 6) % 7;
  const sofar = days.filter((d) => d <= t).length;
  const name = show(start, { month: "long", year: "numeric" });
  return (
    <div className="card">
      <CardHead icon="steps" tone="rose" title="Month by month" sub="Each square is a day. Filled means you did it." />
      <div className="mnav">
        <button type="button" className="l" onClick={() => setMonth(month - 1)} disabled={month <= first} aria-label="Previous month">‹</button>
        <b aria-live="polite">{name}</b>
        <button type="button" className="l" onClick={() => setMonth(month + 1)} disabled={month >= last} aria-label="Next month">›</button>
      </div>
      {t < JAN1 && <p className="soft sm">Your calendar starts on 1 January 2027.</p>}
      {list.map((h) => {
        const on = days.map((d) => (dayAt(docs, d).hb ?? []).includes(h.id)), n = on.filter(Boolean).length;
        return (
          <div className="rec" key={h.id}>
            <div className="row sp"><b>{h.name}</b><span className="tag">{!sofar ? "Starts 1 January" : sofar < len ? `${n} of ${sofar} days so far` : `${n} of ${len} days`}</span></div>
            <div className="sq" role="img" aria-label={`${h.name}: done on ${n} of ${sofar} days in ${name}`}>
              {WEEKDAYS.map((w, i) => <span key={"w" + i}>{w}</span>)}
              {Array.from({ length: lead }, (_, i) => <em key={"e" + i} />)}
              {days.map((d, i) => <i key={i} data-on={on[i] || undefined} data-today={d === t || undefined} data-later={d > t || undefined}>{i + 1}</i>)}
            </div>
          </div>);
      })}
      <p className="soft sm gap">Missed a day? That&apos;s fine. Just tick it today.</p>
    </div>
  );
}

export function HabitsPage() {
  return (
    <Hero title="Daily habits" text="Small things you want to do every day. Tick them here or on your Today page. The days you keep them in a row add up.">
      <div className="tdy"><div className="col"><Habits title="Today" /></div><Record /></div>
    </Hero>
  );
}
