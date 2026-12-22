"use client";
import { useState } from "react";
import { Field, Hero, Seg } from "@/components/ui";
import { ROLE, ROLES } from "@/lib/constants";
import { DAY, PART, PART_MONTH, PART_SHORT, START, show, started, thisPart, thisWeek } from "@/lib/dates";
import { current, fmt, num, partGoal, projects, score } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { setRole } from "./actions";

const average = (n: (number | null)[]) => { const x = n.filter((v): v is number => v != null); return x.length ? Math.round((x.reduce((a, b) => a + b, 0) / x.length) * 100) : null; };
const pastWeeks = (part: number) => (started() ? Array.from({ length: 13 }, (_, i) => part * 13 + i).filter((w) => w <= thisWeek()) : []);

function Decide({ p, part }: { p: Project; part: number }) {
  const id = `q${part}`, key = `d_${p.id}`, value = useStore((s) => (s.docs[id] as unknown as Record<string, number> | undefined)?.[key]), patch = useStore((s) => s.patch);
  const goal = partGoal(p, part), done = average(pastWeeks(part).map((w) => score([p], w)));
  return (
    <div className="grp"><h3>{p.name}</h3>{goal && <p>You wanted: {goal}</p>}
      <p className="soft">{[num(p.to) == null ? "No number set" : `${fmt(current(p))} of ${fmt(num(p.to)!)} ${p.unit ?? ""}`, done != null && `${done}% of weekly steps done`].filter(Boolean).join(". ")}.</p>
      <Seg label={`Decide on ${p.name}`} options={[[0, "Keep going"], [1, "Change it"], [2, "Stop"]] as const} value={value} onPick={(n) => patch(id, { [key]: n }, { k: "q" })} />
      {part < 3 && <><Field className="gap sm" doc={p.id} name={`g${part + 1}`} id={`q-${p.id}`} label={`By the end of ${PART_MONTH[part + 1]}, I want`} /><div className="row sm gap"><span>Next three months</span><Seg label="Next three months" options={ROLES.map((r) => [r, ROLE[r]] as const)} value={p.q[part + 1]} onPick={(r) => setRole(p, part + 1, r)} /></div></>}</div>
  );
}

export function Review() {
  const docs = useStore((s) => s.docs), [part, setPart] = useState(thisPart), all = projects(docs), list = all.filter((p) => p.q[part] !== "p");
  const weeks = Array.from({ length: 52 }, (_, w) => score(all, w) ?? 0), avg = average(pastWeeks(part).map((w) => score(all, w))), from = START + (part * 13 + 12) * 7 * DAY, id = `q${part}`, base = { k: "q" };
  return (
    <>
      <Hero title={PART[part]} text={`Your three-month review. Do it in the last week, ${show(from)} to ${show(from + 6 * DAY)}. Decide what continues before you plan anything new.`} aside={<Seg label="Which months" options={[[0, "Jan"], [1, "Apr"], [2, "Jul"], [3, "Oct"]] as const} value={part} onPick={setPart} />} />
      {weeks.some(Boolean) && <section className="band bottom0"><div className="in"><h2>{avg == null ? "Weekly steps done" : `You did ${avg}% of what you planned in these three months`}</h2>
        <div className="bars" role="img" aria-label="Share of weekly steps done in each of the 52 weeks">{weeks.map((s, i) => <i key={i} className={s ? undefined : "r0"} title={`Week ${i + 1}: ${Math.round(s * 100)}%`} style={s ? { height: `${s * 100}%` } : undefined} />)}</div><div className="bl">{PART_SHORT.map((p) => <span key={p}>{p}</span>)}</div></div></section>}
      <section className="band"><div className="in two"><div><h2>Keep, change or stop</h2>{list.map((p) => <Decide key={p.id} p={p} part={part} />)}{!list.length && <p className="soft gap">Nothing was active in these months.</p>}</div>
        <div className="panel stack" key={part}><h2>Look back</h2><Field doc={id} name="proud" base={base} area label="What are you proud of?" /><Field doc={id} name="learn" base={base} area label="What did you learn?" /><Field doc={id} name="drop" base={base} area label="What are you letting go of?" /><Field doc={id} name="next" base={base} area label="What matters most in the next three months?" /></div></div></section>
    </>
  );
}
