"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Dialog, Face, Field, Hero, burst } from "@/components/ui";
import { Verse } from "@/components/Verse";
import { YearGrid } from "@/components/YearGrid";
import { FEEL } from "@/lib/constants";
import { DAY, at, dayOfYear, show, started, thisPart, thisWeek, today } from "@/lib/dates";
import { checkIns, dayAt, dayId, daysInARow, doneCount, habits, lookBack, meta, plural, posts, projects, socialsOn, vision, weekly } from "@/lib/plan";
import { siteUrl, whatsapp } from "@/lib/share";
import { say, useStore } from "@/lib/store";
import { canSignIn } from "@/lib/supabase";
import { tick } from "./actions";
import { Habits } from "./Habits";
import { PostRow } from "./posts/PostRow";

function CheckIn() {
  const t = today(), id = dayId(t), base = { k: "d" }, docs = useStore((s) => s.docs), d = dayAt(docs, t), patch = useStore((s) => s.patch);
  const feel = (n: number, el: Element) => {
    const first = d.feel == null, same = d.feel === n;
    patch(id, { feel: same ? null : n }, base);
    if (same) return;
    burst(el);
    if (first) { const r = daysInARow(useStore.getState().docs); say(r > 1 ? `${r} days in a row` : "Checked in for today"); }
  };
  const done = (i: 0 | 1 | 2, el: Element) => {
    const next = { ...d, [`x${i}`]: !d[`x${i}`] };
    patch(id, { [`x${i}`]: !d[`x${i}`] }, base);
    if (next.x0 && next.x1 && next.x2 && next.t0 && next.t1 && next.t2) { burst(el); say("All three done"); }
  };
  return (
    <div className="card">
      <h2>How is today?</h2>
      <div className="feel">{FEEL.map((f, i) => <button type="button" key={f.name} aria-pressed={d.feel === i} onClick={(e) => feel(i, e.currentTarget)}><Face feel={i} />{f.name}</button>)}</div>
      <Field className="gap" doc={id} name="good" base={base} label="One thing I'm grateful for today" placeholder="A customer said thank you" maxLength={200} />
      <h2 className="gap">My 3 tasks for today</h2>
      <p className="soft">Your to-do list for today, most important first. Tick each one when it&apos;s done.</p>
      {([0, 1, 2] as const).map((i) => (
        <div className="t3" key={i}>
          <Check on={!!d[`x${i}`]} label={`Done, task ${i + 1}`} onClick={(e) => done(i, e.currentTarget)} />
          <Field className={d[`x${i}`] ? "done" : undefined} doc={id} name={`t${i}`} base={base} label={<span className="vh">Task {i + 1}</span>} placeholder={["e.g. Send the invoice", "e.g. Call Mum", "e.g. Tidy my room"][i]} />
        </div>))}
    </div>
  );
}

function GetReady() {
  const docs = useStore((s) => s.docs), main = projects(docs).filter((p) => p.q[thisPart()] === "f");
  const steps: [boolean, string, string][] = [
    [!!vision(docs).word, "Choose one word for your year", "/vision"], [main.length > 0, "Pick your main three", "/year"],
    [main.length > 0 && main.every((p) => weekly(p).length > 0), "Give each one a weekly step", "/year"], [habits(docs).length > 0, "Add your daily habits", "#habits"],
    ...(socialsOn(docs) ? [[posts(docs).some((p) => p.t), "Write down your first post idea", "/posts"] as [boolean, string, string]] : [])];
  const left = steps.filter(([ok]) => !ok).length;
  return (
    <div><h2>Get ready for 2027</h2><p className="soft">{left ? `${plural(left, "small step")} left.` : "You're ready. Come back tomorrow and check in again."}</p>
      {steps.map(([ok, text, href]) => <div className="li" key={text}><span className="ck" data-on={ok || undefined} /><Link className={`g${ok ? " done" : ""}`} href={href}>{text}</Link></div>)}
    </div>
  );
}

function ThisWeek() {
  const docs = useStore((s) => s.docs), w = thisWeek();
  const steps = projects(docs).filter((p) => p.q[thisPart()] === "f").flatMap((p) => weekly(p).map((t) => ({ p, t })));
  return (
    <div><h2>This week&apos;s steps</h2>
      {steps.length ? steps.slice(0, 6).map(({ p, t }) => {
        const n = doneCount(p, w, t.id), full = n >= t.n;
        return <div className="li" key={p.id + t.id}><span className={`g${full ? " done" : ""}`}>{t.t}<br /><span className="tag">{p.name}, {Math.min(n, t.n)} of {t.n} done</span></span><Check on={full} label={`Add one: ${t.t}`} onClick={(e) => { tick(p, w, t.id, full ? t.n : n + 1); if (n + 1 === t.n) burst(e.currentTarget); }} /></div>;
      }) : <p className="gap">No weekly steps yet. Add them inside your main projects.</p>}
      <Link className="l" href="/week">See the whole week</Link></div>
  );
}

function ShowedUp() {
  const docs = useStore((s) => s.docs), all = checkIns(docs).length, row = daysInARow(docs), now = posts(docs).filter((p) => p.d && at(p.d) === today());
  return (
    <div><h2>{row > 1 ? "Days in a row" : "Days you showed up"}</h2><div className="big">{row > 1 ? row : all}</div>
      <p>{!all ? "Tap a face above and today counts as your first." : row > 1 ? `${plural(all, "day")} checked in altogether.` : "Miss a day? Just carry on from today."}</p>
      {row >= 3 && <a className="b q s wa gap" href={whatsapp(`I've checked in on MyPlans ${row} days in a row. I'm planning my 2027 with it, join me: ${siteUrl()}`)} target="_blank" rel="noopener">Share on WhatsApp</a>}
      {now.length > 0 && <><h3 className="gap">To post today</h3>{now.map((p) => <PostRow key={p.id} post={p} />)}</>}</div>
  );
}

function Jar() {
  const docs = useStore((s) => s.docs), [open, setOpen] = useState(false), t = today();
  const notes = checkIns(docs).filter((d) => d.good), old = notes.filter((d) => d.id !== dayId(t)), one = old[Math.floor(t / DAY) % (old.length || 1)];
  return (
    <div><h2>{one ? "Remember this?" : "Gratitude jar"}</h2>
      {one ? <><p className="mem">{one.good}</p><p className="soft">{show(at(one.id.slice(1)), { day: "numeric", month: "long" })}</p><button type="button" className="l" onClick={() => setOpen(true)}>Open the whole jar, {plural(notes.length, "note")}</button></>
        : <p className="gap">Each thing you&apos;re grateful for is kept here. They come back to you, one at a time.</p>}
      {open && <Dialog title="Gratitude jar" onClose={() => setOpen(false)}><div>{[...notes].reverse().map((d) => <div className="li" key={d.id}><time>{show(at(d.id.slice(1)))}</time><span className="g">{d.good}</span></div>)}</div><button type="button" className="b" onClick={() => setOpen(false)}>Close</button></Dialog>}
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
      <div><h2>Save my plan</h2><p className="soft">Right now it&apos;s only on this phone. Add your email so you never lose it.</p></div>
      <Link className="b" href="/signin">Save my plan</Link>
    </div>
  );
}

export function Today() {
  const docs = useStore((s) => s.docs), hour = new Date().getHours(), n = dayOfYear(), name = meta(docs).name?.trim(), word = vision(docs).word;
  return (
    <>
      <Hero title={`${hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}${name ? `, ${name}` : ""}`} aside={<Verse />}
        text={<>{n < 1 ? `${plural(1 - n, "day")} to 2027. Start today and you'll already have the habit.` : `${show(today(), { weekday: "long", day: "numeric", month: "long" })}. Day ${n} of 365.`}{word && <> Your word for the year: <b>{word}</b>.</>}</>}>
        <SaveCard /><LookBack />
        <div className="tdy"><div className="col"><CheckIn /><Habits /></div><div className="card"><h2>How your year felt</h2><p className="soft">Each dot is a day, coloured by the face you tapped. Tap a dot to read that day.{n < 1 && " The top row is this December, for practice."}</p><YearGrid /></div></div>
      </Hero>
      <section className="band"><div className="in trio">{started() ? <ThisWeek /> : <GetReady />}<ShowedUp /><Jar /></div></section>
    </>
  );
}
