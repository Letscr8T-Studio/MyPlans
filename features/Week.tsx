"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Field, Hero, Seg, burst } from "@/components/ui";
import { ROLE, often } from "@/lib/constants";
import { DAY, PART_END, START, at, partOf, show, started, thisWeek, today } from "@/lib/dates";
import { doneCount, num, oneOffs, partGoal, posts, projects, score, weekly } from "@/lib/plan";
import { siteUrl, whatsapp } from "@/lib/share";
import { say, useStore } from "@/lib/store";
import type { Project, Week as WeekDoc } from "@/lib/types";
import { projectHref } from "./Year";
import { tick, toggleDate, toggleTask } from "./actions";
import { PostRow } from "./posts/PostRow";

const MOOD = [[0, "On track"], [1, "Wobbling"], [2, "Off track"]] as const;

function Group({ p, w }: { p: Project; w: number }) {
  const part = partOf(w), from = START + w * 7 * DAY, to = from + 6 * DAY, goal = partGoal(p, part);
  const once = [
    ...oneOffs(p).filter((t) => (t.done ? t.dw === w : t.due ? at(t.due) <= to : w === thisWeek())).map((t) => ({ id: t.id, t: t.t, d: t.due, tag: t.s, who: t.who, done: t.done, go: () => toggleTask(p, t.id, w) })),
    ...p.ms.filter((m) => m.d && (m.done ? at(m.d) >= from && at(m.d) <= to : at(m.d) <= to)).map((m) => ({ id: m.id, t: m.t, d: m.d, tag: "Big date", who: "", done: m.done, go: () => toggleDate(p, m.id) }))];
  return (
    <div className="grp"><h3>{p.name}<span className="tag">{ROLE[p.q[part]]}</span></h3>{goal && <p className="aim">By {PART_END[part]}: {goal}</p>}
      {weekly(p).map((t) => (
        <div className="li wk" key={t.id}><span className="g">{t.t}<br /><span className="tag">{[t.s, t.s ? often(t.n).toLowerCase() : often(t.n), t.who].filter(Boolean).join(", ")}</span></span>
          <span className="cks">{Array.from({ length: t.n }, (_, i) => <Check key={i} on={doneCount(p, w, t.id) > i} label={`${t.t}, ${i + 1} of ${t.n}`} onClick={(e) => { if (i + 1 === t.n && doneCount(p, w, t.id) < t.n) burst(e.currentTarget); tick(p, w, t.id, i + 1); }} />)}</span></div>))}
      {once.map((x) => <div className="li" key={x.id}><span className={`g${x.done ? " done" : ""}`}>{x.t}<br /><span className={`tag${!x.done && x.d && at(x.d) < today() ? " late" : ""}`}>{[x.tag, x.d ? `due ${show(at(x.d))}` : "no date", x.who].filter(Boolean).join(", ")}</span></span><Check on={!!x.done} label={`Done: ${x.t}`} onClick={x.go} /></div>)}
      {!weekly(p).length && !once.length && <p className="soft">No steps yet. <Link className="l" href={projectHref(p)}>Add one</Link></p>}</div>
  );
}

function CheckIn({ w, main }: { w: number; main: Project[] }) {
  const id = `w${w}`, base = { k: "w" }, docs = useStore((s) => s.docs), k = (docs[id] ?? {}) as Partial<WeekDoc>, patch = useStore((s) => s.patch);
  const all = projects(docs).filter((p) => p.q[partOf(w)] !== "p"), s = score(all, w);
  const text = [`Week ${w + 1} of 2027`, s != null && `${Math.round(s * 100)}% of my weekly steps done`, ...main.filter((p) => num(p.to) != null).map((p) => `${p.name}: ${p.now || 0} of ${p.to} ${p.unit ?? ""}`),
    k.mood != null && `These three months: ${MOOD[k.mood][1].toLowerCase()}`, k.win && `Went well: ${k.win}`, k.stuck && `Got in the way: ${k.stuck}`, k.change && `Next week: ${k.change}`].filter(Boolean).join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(text); say("Update copied"); } catch { say("Your browser didn't allow copying"); } };
  return (
    <div className="panel stack"><h2>Weekly check-in</h2><p className="soft">Ten minutes, same time every week.</p>
      {main.filter((p) => num(p.to) != null).map((p) => <Field key={p.id} doc={p.id} name="now" id={`n-${p.id}`} type="number" step="any" inputMode="decimal" label={`${p.name}: ${p.unit || "number"} now`} />)}
      <Field doc={id} name="win" base={base} area label="What went well?" /><Field doc={id} name="stuck" base={base} area label="What got in the way?" /><Field doc={id} name="change" base={base} area label="What will you do differently next week?" />
      <div><b className="sm">How are these three months looking?</b><Seg label="How it looks" options={MOOD} value={k.mood} onPick={(mood) => patch(id, { mood }, base)} /></div>
      <div className="row"><a className="b wa" href={whatsapp(`${text}\n\nPlanned with MyPlans: ${siteUrl()}`)} target="_blank" rel="noopener">Send on WhatsApp</a><button type="button" className="b q" onClick={copy}>Copy</button></div><p className="sm soft">Send it to one person who will ask you about it.</p></div>
  );
}

export function Week() {
  const docs = useStore((s) => s.docs), [w, setW] = useState(thisWeek), part = partOf(w), from = START + w * 7 * DAY, to = from + 6 * DAY;
  const list = projects(docs).filter((p) => p.q[part] !== "p").sort((a, b) => (a.q[part] === "f" ? 0 : 1) - (b.q[part] === "f" ? 0 : 1)), s = score(list, w), out = posts(docs).filter((c) => c.d && at(c.d) >= from && at(c.d) <= to);
  const note = w % 13 === 12 ? "This is a review week. Rest, look back, then choose what comes next." : !started() ? "Not started yet, so set it up now." : s == null ? "" : `${Math.round(s * 100)}% of weekly steps done.`;
  return (
    <>
      <Hero title={`Week ${w + 1}`} text={`${show(from)} to ${show(to)}. ${note}`} aside={<div className="row"><button type="button" className="b q" disabled={!w} onClick={() => setW(w - 1)}>Previous</button><button type="button" className="b q" disabled={w === 51} onClick={() => setW(w + 1)}>Next</button>{w !== thisWeek() && <button type="button" className="b" onClick={() => setW(thisWeek())}>This week</button>}</div>} />
      <section className="band"><div className="in two"><div><h2>What moves things forward</h2>{list.map((p) => <Group key={p.id} p={p} w={w} />)}{!list.length && <p className="soft gap">No active projects in these months.</p>}
        {out.length > 0 && <div className="grp"><h3>Posts this week</h3>{out.map((c) => <PostRow key={c.id} post={c} />)}</div>}</div>
        <CheckIn key={w} w={w} main={list.filter((p) => p.q[part] === "f")} /></div></section>
    </>
  );
}
