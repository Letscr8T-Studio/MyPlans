"use client";
import Link from "next/link";
import { useState } from "react";
import { CardHead, Check, Face, Field, Icon, burst } from "@/components/ui";
import { Verse } from "@/components/Verse";
import { FEEL } from "@/lib/constants";
import { JAN1, dayOfYear, show, thisPart, thisWeek, today } from "@/lib/dates";
import { checkIns, dayAt, dayId, daysInARow, doneCount, habits, lookBack, meta, plural, projects, vision, weekly } from "@/lib/plan";
import { siteUrl, whatsapp } from "@/lib/share";
import { say, useStore } from "@/lib/store";
import { canSignIn } from "@/lib/supabase";
import { tick } from "./actions";
import { Habits } from "./Habits";

const base = { k: "d" };

/** The coloured card at the top: how much of today is done, the run of days, and this week's verse. */
function Summary() {
  const docs = useStore((s) => s.docs), t = today(), d = dayAt(docs, t), hs = habits(docs), ticked = d.hb ?? [], n = dayOfYear();
  const todos = ([0, 1, 2] as const).filter((i) => d[`t${i}`]?.trim());
  const total = 1 + todos.length + hs.length, done = (d.feel != null ? 1 : 0) + todos.filter((i) => d[`x${i}`]).length + hs.filter((h) => ticked.includes(h.id)).length;
  const row = daysInARow(docs), all = checkIns(docs).length, r = 27, c = 2 * Math.PI * r;
  return (
    <div className="sum">
      <div className="sum-top">
        <div className="dring" role="img" aria-label={`${done} of ${total} done today`}>
          <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r={r} /><circle cx="32" cy="32" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - done / total)} /></svg>
          <b>{done}<small>/{total}</small></b>
        </div>
        <div className="sum-t"><p>Today</p><b>{done >= total ? "All done. Well done!" : done ? `${done} of ${total} done` : "Let's begin"}</b><span>{n < 1 ? "A practice day" : `Day ${n} of 365`}</span></div>
        {n < 1
          ? <div className="streak"><Icon name="star" /><b>{1 - n}</b><span>{1 - n === 1 ? "day" : "days"} to 2027</span></div>
          : <div className="streak" title={`${plural(all, "day")} checked in altogether`}><Icon name="flame" /><b>{row}</b><span>{row === 1 ? "day" : "days"} in a row</span></div>}
      </div>
      {n < 1 && <p className="sum-note">Your year starts on 1 January 2027. Until then, try things out. Nothing counts yet: your days, habits and journal all start fresh on the 1st.</p>}
      <Verse />
      {row >= 3 && <a className="sum-share" href={whatsapp(`I've checked in on MyPlans ${row} days in a row. I'm planning my 2027 with it, join me: ${siteUrl()}`)} target="_blank" rel="noopener">Share my {row}-day run on WhatsApp</a>}
    </div>
  );
}

function Feel() {
  const t = today(), id = dayId(t), d = dayAt(useStore((s) => s.docs), t), patch = useStore((s) => s.patch);
  const practice = t < JAN1;
  const feel = (n: number, el: Element) => {
    const first = d.feel == null, same = d.feel === n;
    patch(id, { feel: same ? null : n }, base);
    if (same) return;
    // Celebrate the good days only. On a tired or hard day, a kind word instead of confetti.
    if (n <= 1) burst(el);
    const r = daysInARow(useStore.getState().docs);
    if (n >= 3) say(n === 4 ? "Sorry today is hard. Be gentle with yourself. Tomorrow is a new day." : "Rest when you can. You're still showing up.");
    else if (first) say(practice ? "Saved. Your journal starts on 1 January" : r > 1 ? `${r} days in a row` : "Checked in for today");
  };
  return (
    <div className="card">
      <CardHead icon="smile" tone="amber" title="How is today?" sub={practice ? "Try it out. Your journal starts counting on 1 January 2027." : <>Tap a face. It&apos;s kept in your <Link href="/journal">Journal</Link>.</>} />
      <div className="feel">{FEEL.map((f, i) => <button type="button" key={f.name} aria-pressed={d.feel === i} onClick={(e) => feel(i, e.currentTarget)}><Face feel={i} />{f.name}</button>)}</div>
      <Field className="gap grat" doc={id} name="good" base={base} label={<><Icon name="heart" />One thing I&apos;m grateful for today</>} placeholder="e.g. A call from my sister" maxLength={200} />
    </div>
  );
}

/** The weekly steps of the main goals. This is where the goals from onboarding show up every day. */
function GoalSteps() {
  const docs = useStore((s) => s.docs), w = thisWeek(), main = projects(docs).filter((p) => p.q[thisPart()] === "f");
  const steps = main.flatMap((p) => weekly(p).map((t) => ({ p, t })));
  return (
    <div className="card">
      <CardHead icon="goal" tone="rose" title="This week, for my goals" sub={steps.length ? "Your weekly steps. Tick one each time you do it." : undefined} action={steps.length ? <Link className="l sm" href="/week">Week</Link> : undefined} />
      {steps.length ? steps.slice(0, 6).map(({ p, t }) => {
        const n = doneCount(p, w, t.id), full = n >= t.n;
        return <div className="li" key={p.id + t.id}><Check on={full} label={`Add one: ${t.t}`} onClick={(e) => { tick(p, w, t.id, full ? t.n : n + 1); if (n + 1 === t.n) burst(e.currentTarget); }} /><span className={`g${full ? " done" : ""}`}>{t.t}<br /><span className="tag">{p.name}{t.n > 1 && `, ${Math.min(n, t.n)} of ${t.n} this week`}</span></span></div>;
      }) : <div className="empty"><p>{main.length ? "Give each main goal one small thing to do every week, and it shows up here to tick." : "Choose up to three main goals, and their weekly steps show up here."}</p><Link className="b s" href="/year">{main.length ? "Add weekly steps" : "Choose my goals"}</Link></div>}
    </div>
  );
}

function ToDo() {
  const t = today(), id = dayId(t), d = dayAt(useStore((s) => s.docs), t), patch = useStore((s) => s.patch);
  const done = (i: 0 | 1 | 2, el: Element) => {
    const next = { ...d, [`x${i}`]: !d[`x${i}`] };
    patch(id, { [`x${i}`]: !d[`x${i}`] }, base);
    if (next.x0 && next.x1 && next.x2 && next.t0 && next.t1 && next.t2) { burst(el); say("All three done"); }
  };
  return (
    <div className="card">
      <CardHead icon="list" tone="blue" title="My to-do today" sub="Up to three things, for your goals or anything else. Three, so you can finish them." />
      {([0, 1, 2] as const).map((i) => (
        <div className="t3" key={i}>
          <Check on={!!d[`x${i}`]} label={`Done, to-do ${i + 1}`} onClick={(e) => done(i, e.currentTarget)} />
          <Field className={d[`x${i}`] ? "done" : undefined} doc={id} name={`t${i}`} base={base} label={<span className="vh">To-do {i + 1}</span>} placeholder={["e.g. Send the invoice", "e.g. Call Mum", "e.g. Tidy my room"][i]} />
        </div>))}
    </div>
  );
}

/** What a new person still has to set up, in order. Folded to its heading and bar until tapped. Gone once it's all done. */
function SetUp() {
  const docs = useStore((s) => s.docs), v = vision(docs), main = projects(docs).filter((p) => p.q[thisPart()] === "f"), [open, setOpen] = useState(false);
  const steps: [boolean, string, string][] = [
    [!!(v.best || v.hard || v.less || v.off || v.thanks), "Look back on 2026", "/vision"],
    [!!v.letter, "Write your letter for 2027", "/vision#letter"],
    [main.length > 0, "Choose your main goals", "/year"],
    [main.length > 0 && main.every((p) => weekly(p).length > 0), "Give each main goal a weekly step", "/year"],
    [habits(docs).length > 0, "Add your daily habits", "/habits"]];
  const done = steps.filter(([ok]) => ok).length;
  if (done === steps.length) return null;
  return (
    <div className="card setupc" data-open={open || undefined}>
      <button type="button" className="fold" aria-expanded={open} aria-controls="setup-steps" onClick={() => setOpen(!open)}>
        <CardHead icon="spark" tone="violet" title="Set up your year" sub={`${done} of ${steps.length} done`} action={<Icon name="chev" className="chev" />} />
        <div className="meter" aria-hidden="true"><i style={{ width: `${(done / steps.length) * 100}%` }} /></div>
      </button>
      {open && <div id="setup-steps">{steps.map(([ok, text, href]) => <Link className="li" key={text} href={href}><span className="ck" data-on={ok || undefined} /><span className={`g${ok ? " done" : ""}`}>{text}</span>{!ok && <Icon name="chev" className="chev" />}</Link>)}</div>}
    </div>
  );
}

/** In the first ten days of a month, a short look back at the month just gone. Closing it hides it on every device. */
function LookBack() {
  const docs = useStore((s) => s.docs), patch = useStore((s) => s.patch), m = lookBack(docs), t = new Date(today());
  if (!m || t.getUTCDate() > 10 || meta(docs).lb === m.key) return null;
  const top = m.feels.indexOf(Math.max(...m.feels)), close = () => patch("meta", { lb: m.key }, { k: "s" });
  const text = [`My ${m.name} on MyPlans`, `Checked in on ${m.checked} of ${m.days} days`, `Mostly felt: ${FEEL[top].name.toLowerCase()}`, m.steps > 0 && `${plural(m.steps, "weekly step")} done`, m.habitTicks > 0 && `${plural(m.habitTicks, "habit")} ticked`, m.grateful > 0 && `${plural(m.grateful, "thing")} I was grateful for`, `Plan your year too: ${siteUrl()}`].filter(Boolean).join("\n");
  return (
    <div className="card look">
      <p className="tag">A look back</p><h2>Your {m.name}</h2>
      <p>You checked in on <b>{m.checked} of {m.days} days</b>, and it mostly felt <b>{FEEL[top].name.toLowerCase()}</b>.</p>
      <div className="mix feelmix" aria-hidden="true">{m.feels.map((n, i) => n > 0 && <i key={i} style={{ flex: n, background: FEEL[i].color }} />)}</div>
      <div className="look-n">{[[m.steps, "weekly steps done"], [m.habitTicks, "habits ticked"], [m.grateful, "things you were grateful for"]].filter(([n]) => (n as number) > 0).map(([n, l]) => <div key={l as string}><b>{n}</b><span>{l}</span></div>)}</div>
      <div className="row"><a className="b wa" href={whatsapp(text)} target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" className="b q" onClick={close}>Close</button></div>
    </div>
  );
}

/** Until they add an email, the plan lives on this phone only. A gentle, steady nudge. */
function SaveCard() {
  const local = useStore((s) => s.owner === "local" && s.save !== "choose");
  if (!canSignIn || !local) return null;
  return (
    <div className="card savec">
      <CardHead icon="cloud" tone="blue" title="Save my plan" sub="Right now it's only on this phone. Add your email so you never lose it." />
      <Link className="b" href="/signin">Save my plan</Link>
    </div>
  );
}

export function Today() {
  const docs = useStore((s) => s.docs), hour = new Date().getHours(), name = meta(docs).name?.trim();
  return (
    <section className="page"><div className="in">
      <header className="ph-h"><p className="ov">{show(today(), { weekday: "long", day: "numeric", month: "long" })}</p><h1>{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}{name && <>, <span>{name}</span></>}</h1></header>
      <Summary />
      <SaveCard /><LookBack /><SetUp />
      <div className="tdy"><div className="col"><Feel /><GoalSteps /></div><div className="col"><ToDo /><Habits /></div></div>
    </div></section>
  );
}
