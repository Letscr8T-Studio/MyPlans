"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Hero } from "@/components/ui";
import { ROLE } from "@/lib/constants";
import { PART, PART_END, PART_SHORT, at, place, show, started, thisPart, thisWeek, today } from "@/lib/dates";
import { current, fmt, meta, nextDate, num, oneOffs, partGoal, plural, progress, projects, score, untilText, vision, weekly } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { AddProject, EditTitle } from "./YearDialogs";
import { toggleDate, toggleTask } from "./actions";

export const projectHref = (p: Project) => `/project?id=${p.id}`;

function Row({ p }: { p: Project }) {
  const [part, x] = place(today());
  return (
    <div className="r"><Link className="nm" href={projectHref(p)}>{p.name}</Link>
      <div className="qs">{p.q.map((role, i) => (
        <div className="qc" key={i}>
          <Link className={`tp ${role}${p.q[i - 1] !== role ? " a" : ""}${p.q[i + 1] !== role ? " e" : ""}`} href={projectHref(p)} aria-label={`${p.name}, ${PART[i]}: ${ROLE[role]}`} tabIndex={-1}>
            {role !== "p" && Array.from({ length: 13 }, (_, w) => ((score([p], i * 13 + w) ?? 0) >= 0.7 ? <i key={w} /> : <b key={w} />))}
          </Link>
          {p.ms.filter((m) => m.d && place(at(m.d))[0] === i).map((m) => <span key={m.id} className={`ms${m.done ? " d" : ""}`} title={m.t} style={{ left: `clamp(11px,${place(at(m.d))[1]}%,calc(100% - 11px))` }} />)}
          {started() && part === i && <span className="now" style={{ left: `${x}%` }} />}
        </div>))}
      </div></div>
  );
}

function Focus({ p }: { p: Project }) {
  const part = thisPart(), goal = partGoal(p, part), done = progress(p), next = nextDate(p), steps = weekly(p);
  return (
    <article className="fo"><h3>{p.name}</h3>
      <p>{goal ? <><b>By {PART_END[part]}:</b> {goal}</> : p.goal ? <><b>This year:</b> {p.goal}</> : `Open it and write what you want done by ${PART_END[part]}.`}</p>
      {done != null && <><div className="big">{fmt(current(p))} <small>of {fmt(num(p.to)!)} {p.unit}</small></div><div className="pr"><i style={{ width: `${done * 100}%` }} /></div></>}
      <dl>{steps.length > 0 && <div><dt>Every week</dt>{steps.slice(0, 3).map((t) => <dd key={t.id}>{t.t}</dd>)}{steps.length > 3 && <dd>and {steps.length - 3} more</dd>}</div>}{next && <div><dt>Next, {show(at(next.d))}</dt><dd>{next.t}</dd></div>}</dl>
      <Link className="l" href={projectHref(p)}>Open {p.name}</Link></article>
  );
}

function ComingUp({ list }: { list: Project[] }) {
  const docsOf = (id: string) => useStore.getState().docs[id] as Project;
  const items = list.flatMap((p) => [
    ...p.ms.filter((m) => m.d && !m.done).map((m) => ({ p, id: m.id, t: m.t, d: m.d, go: () => toggleDate(docsOf(p.id), m.id) })),
    ...oneOffs(p).filter((t) => t.due && !t.done).map((t) => ({ p, id: t.id, t: t.t, d: t.due!, go: () => toggleTask(docsOf(p.id), t.id, thisWeek()) }))]).sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 7);
  return (
    <div><h2>Coming up</h2><div className="gap">{items.map((x) => (
      <div className="li" key={x.p.id + x.id}><time className={at(x.d) < today() ? "late" : undefined}>{show(at(x.d))}</time><span className="g">{x.t}<br /><span className="tag">{x.p.name}</span></span><Check on={false} label={`Mark done: ${x.t}`} onClick={() => { x.go(); say(`Done: ${x.t}`, x.go); }} /></div>))}
      {!items.length && <p className="soft">No dates set. Add big dates inside a project and they show up here.</p>}</div></div>
  );
}

function NotNow({ list }: { list: Project[] }) {
  const part = thisPart(), later = list.filter((p) => p.q[part] === "p");
  return (
    <div className="panel"><h2>Not now</h2><p className="soft">Left for later on purpose. They come back up at your next review.</p>
      {later.map((p) => { const i = p.q.findIndex((r, n) => n > part && r !== "p"); return <div className="li" key={p.id}><Link className="g strong" href={projectHref(p)}>{p.name}</Link><span className="tag">{i < 0 ? "Later" : `From ${["", "April", "July", "October"][i]}`}</span></div>; })}
      {!later.length && <p>Nothing is waiting. If your week feels full, start here.</p>}</div>
  );
}

export function Year() {
  const docs = useStore((s) => s.docs), [open, setOpen] = useState<"" | "add" | "title">("");
  const list = projects(docs), part = thisPart(), main = list.filter((p) => p.q[part] === "f"), active = list.filter((p) => p.q.some((r) => r !== "p")), off = list.filter((p) => !active.includes(p)), m = meta(docs), word = vision(docs).word;
  return (
    <>
      <Hero title={m.title || "My 2027"} text={`${m.why || untilText()}${word ? ` My word is ${word}.` : ""}`} aside={<div className="row"><button type="button" className="b" onClick={() => setOpen("add")}>Add a project</button><button type="button" className="b q" onClick={() => setOpen("title")}>Edit title</button></div>} />
      <section className="band"><div className="in"><h2 className="below">The year at a glance</h2>
        {list.length ? <>
          <div className="r h"><span /><div className="qs">{PART_SHORT.map((name, i) => { const n = list.filter((p) => p.q[i] === "f").length; return <div className="qh" key={name}><b>{name}</b><span className={n > 3 ? "over" : undefined}>{n} main{n > 3 && ", aim for 3"}</span></div>; })}</div></div>
          {active.map((p) => <Row key={p.id} p={p} />)}
          <div className="key"><span><u className="kf" />Main</span><span><u className="ks" />Keep going</span><span><u className="kp" />Later</span>{off.length > 0 && <span className="wrap">Saved for later: {off.map((p) => <Link key={p.id} className="l" href={projectHref(p)}>{p.name}</Link>)}</span>}</div>
        </> : <><p className="soft below">Add the first thing you&apos;re working on in 2027.</p><button type="button" className="b" onClick={() => setOpen("add")}>Add a project</button></>}
      </div></section>
      {main.length > 0 && <section className="dark"><div className="band"><div className="in"><h2>{started() ? "Your main projects right now" : "First up, January to March"}</h2>
        {main.length > 3 && <p className="gap">{plural(main.length, "main project")} is a lot to push at once. Open the ones that can wait and set them to Keep going or Later.</p>}
        <div className="foc">{main.map((p) => <Focus key={p.id} p={p} />)}</div></div></div></section>}
      <section className="band"><div className="in two"><ComingUp list={list} /><NotNow list={list} /></div></section>
      {open === "add" && <AddProject onClose={() => setOpen("")} />}{open === "title" && <EditTitle onClose={() => setOpen("")} />}
    </>
  );
}
